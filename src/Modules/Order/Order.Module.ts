import { Module } from '@nestjs/common';

import UserModel from 'src/Models/UserModel';
import { orderController } from './Order.Controller';

import { UserRepo } from 'src/Repo/User.Dbrepo';
import { OrderRepo } from 'src/Repo/Order.Repo';
import { OrderModel } from 'src/Models/OrderModel';
import { OrderService } from './Order.Service';
import { CouponModel } from 'src/Models/CouponModel';
import { CouponRepo } from 'src/Repo/Coupon.Repo';
import { CartRepo } from 'src/Repo/Cart.Repo';
import { CartModel } from 'src/Models/CartModel';
import { ProductRepo } from 'src/Repo/Product.Dbrepo';
import { productModel } from 'src/Models/ProductModel';
import { categortModel } from 'src/Models/CategoryModel';
import { subCategortModel } from 'src/Models/SubCategoryModel';
import { BrandModel } from 'src/Models/BrandModel';
import { StripeService } from 'src/Common/Services/ScurityService/StripeService';

@Module({
  imports: [
    UserModel,
    OrderModel,
    CouponModel,
    CartModel,
    productModel,
    categortModel,
    subCategortModel,
    BrandModel,
  ],
  controllers: [orderController],
  providers: [
    OrderService,
    OrderRepo,
    UserRepo,
    OrderRepo,
    CouponRepo,
    CartRepo,
    ProductRepo,
    StripeService,
  ],
})
export class orderModule {}
