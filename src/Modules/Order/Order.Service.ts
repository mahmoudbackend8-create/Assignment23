import {
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
} from '@nestjs/common';
import { OrderRepo } from 'src/Repo/Order.Repo';
import { UserRepo } from 'src/Repo/User.Dbrepo';

import { IHUser } from 'src/Models/UserModel';
import { createOrderDTO } from './Order.DTO';
import { CouponRepo } from 'src/Repo/Coupon.Repo';
import { CartRepo } from 'src/Repo/Cart.Repo';
import { ProductRepo } from 'src/Repo/Product.Dbrepo';
import { PayMentMethod, PaymentStatus } from 'src/Common/Enums/OrderEnum';
import { Types } from 'mongoose';
import { StripeService } from 'src/Common/Services/ScurityService/StripeService';

@Injectable()
export class OrderService {
  constructor(
    private readonly _OrderRepo: OrderRepo,
    private readonly _userRepo: UserRepo,
    private readonly _couponRepo: CouponRepo,
    private readonly _cartRepo: CartRepo,
    private readonly _productRepo: ProductRepo,
    private readonly _stripeService: StripeService,
  ) {}
  async createOrder(body: createOrderDTO, user: IHUser) {
    const { address, couponCode, paymentMethod, phone } = body;
    //check if there is coupon available
    let coupon;
    if (couponCode) {
      coupon = await this._couponRepo.findOne({
        filter: { code: couponCode, usedBy: { $nin: [user._id] } },
      });
      if (!coupon) {
        throw new BadRequestException('Coupon not Found Or User Before');
      }
    }
    //check if there is cart and not empity of products
    const cart = await this._cartRepo.findOne({
      filter: { createdBy: user._id },
    });
    if (!cart || !cart.products.length) {
      throw new BadRequestException('Cart not found or empity');
    }
    //ckeck every product in cartArray exist and stock more than quantity required
    for (const product of cart.products) {
      const productExist = await this._productRepo.findOne({
        filter: { _id: product.productId, stock: { $gte: product.quantity } },
      });
      if (!productExist) {
        throw new BadRequestException('Product not found or out of order');
      }
    }
    const order = await this._OrderRepo.Create({
      data: {
        userId: user._id,
        coupon: couponCode ? coupon._id : undefined,
        address,
        phone,
        cart: cart._id,
        totalPrice: couponCode
          ? cart.subTotal - cart.subTotal * (coupon.amount / 100)
          : cart.subTotal,
        paymentMethod,
        status:
          paymentMethod === PayMentMethod.Cash
            ? PaymentStatus.Paid
            : PaymentStatus.Pinding,
      },
    });
    if (!order) {
      throw new HttpException('Fail to create order', 500);
    }
    // decrease stock with quantity ordered
    for (const product of cart.products) {
      const productExist = await this._productRepo.findOneAndUpdate({
        filter: { _id: product.productId },
        update: { $inc: { stock: -product.quantity } },
      });
    }
    //make coupon user by the user
    if (couponCode) {
      coupon = await this._couponRepo.findOneAndUpdate({
        filter: { code: couponCode.toLowerCase() },
        update: { $push: { usedBy: user._id } },
      });
      if (!coupon) {
        throw new BadRequestException('Coupon not Found Or User Before');
      }
    }
    //make cart empity of products
    if (paymentMethod == PayMentMethod.Cash) {
      await this._cartRepo.findOneAndUpdate({
        filter: { createdBy: user._id },
        update: { products: [] },
      });
    }
  }
  async paymentWithStripe(user: IHUser, id: Types.ObjectId) {
    const order = await this._OrderRepo.findOne({
      filter: {
        _id: id,
        status: PaymentStatus.Pinding,
        paymentMethod: PayMentMethod.Card,
      },
      options: {
        populate: [
          { path: 'cart', populate: [{ path: 'products.productId' }] },
          { path: 'coupon' },
        ],
      },
    });
    if (!order) {
      throw new BadRequestException('Order not Found');
    }
    let coupon: any;
    if (order?.coupon) {
      coupon = await this._stripeService.createCoupon(order.coupon['amount']); //coupon["amount"] we made this because we transfere couponId to Object within population
    }
    const session = await this._stripeService.createCheckOutSession({
      customer_email: user.Email,
      metadata: { orderId: order._id.toString() },
      //we made ["products"] because it not an array and we need to make map
      line_items: order.cart['products'].map((product: any) => {
        return {
          price_data: {
            currency: 'usd',
            product_data: {
              name: product.productId.name,
            },
            unit_amount: product.finalPrice * 100,
          },
          quantity: product.quantity,
        };
      }),
      // discounts: coupon ? [{ coupon: coupon.id }] : undefined,
      ...(coupon && { discounts: [{ coupon: coupon.id }] }),
    });
    return session.url;
  }
  async webhook(body: any) {
    const orderId = body.data.object.orderId;
    const paymentIntent = body.data.object.payment_intent;
    const order = await this._OrderRepo.findOneAndUpdate({
      filter: { _id: orderId },
      update: {
        status: PaymentStatus.Paid,
        orderChanges: { paidAt: new Date() },
        paymentIntent,
      },
    });
    return order;
  }
  async refund(id: Types.ObjectId, user: IHUser) {
    const order = await this._OrderRepo.findOneAndUpdate({
      filter: { _id: id, status: { $in: [PaymentStatus.Paid] } },
      update: {
        status: PaymentStatus.Refunded,
        orderChanges: { refundAt: new Date() },
      },
    });
    if (!order) {
      throw new BadRequestException('Order not Found');
    }
    await this._stripeService.createRefundPayment(order.paymentIntent);
    return order;
  }
}
