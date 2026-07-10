import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { S3BucketService } from 'src/Common/Services/S3BucketService';
import { Cart } from 'src/Models/CartModel';
import slugify from 'slugify';
import { CartRepo } from 'src/Repo/Cart.Repo';
import { CreateCartDTO, updateProductQuantityDTO } from './CreateCartDTO';
import { ProductRepo } from 'src/Repo/Product.Dbrepo';
import { IHUser } from 'src/Models/UserModel';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name)
    private readonly _CartRepo: CartRepo,
    private readonly _productRepo: ProductRepo,
  ) {}

  async createCart(user: IHUser, bodyData: CreateCartDTO) {
    const { productId, quantity } = bodyData;
    // check if you choose this product before
    const product = await this._productRepo.findOne({
      filter: { _id: productId, stock: { $gte: quantity } },
    });
    if (!product) {
      throw new BadRequestException('Product not found or Out of Stock');
    }
    //check if you have cart to add product in it
    const cart = await this._CartRepo.findOne({
      filter: { createdBy: user._id },
    });
    if (!cart) {
      const newCart = await this._CartRepo.Create({
        data: {
          createdBy: user._id,
          products: [{ productId, quantity, finalPrice: product.price }],
        },
      });
      return newCart;
    }
    //if you have cart - maybe you product already exist or you will add it
    const productExist = cart.products.find(
      (product) => product.productId.toString() === productId.toString(),
    );
    if (productExist) {
      throw new BadRequestException('Product Already Exist');
    }
    cart.products.push({ productId, quantity, finalPrice: product.price });
    await cart.save();
    return cart;
  }
  async removeProductFromCart(user: IHUser, productId: Types.ObjectId) {
    const product = await this._productRepo.findOne({
      filter: { _id: productId },
    });
    if (!product) {
      throw new BadRequestException('Product not found or Out of Stock');
    }
    //maybe product exist in dataBase but not in cart

    const cart = await this._CartRepo.findOne({
      filter: {
        createdBy: user._id,
        //check if at least array of products have product
        // products: { $elemMatch: { productId } }, // if you want put more than one condition
        //or if you want to find and element in object of array of obj
        'products.productId': new Types.ObjectId(productId),
      },
    });
    if (!cart) {
      throw new BadRequestException('Cart Not Found');
    }

    //save all product exept that we need to remove
    cart.products = cart.products.filter(
      (product) => product.productId.toString() != productId.toString(),
    );

    await cart.save();
    return cart;
  }
  async updateProductQuantityDTO(user: IHUser, body: updateProductQuantityDTO) {
    const { productId, quantity } = body;

    const cart = await this._CartRepo.findOne({
      filter: {
        createdBy: user._id,
        //check if at least array of products have product
        // products: { $elemMatch: { productId } }, // if you want put more than one condition
        //or if you want to find and element in object of array of obj
        'products.productId': new Types.ObjectId(productId),
        //transfere type from string to objId
      },
    });
    if (!cart) {
      throw new BadRequestException('Cart Not Found');
    }

    cart.products.find((product) => {
      if (product.productId.toString() != productId.toString()) {
        product.quantity == quantity;
        //or product.quantity+=quantity  if you want increase
        return product;
      }
    });

    await cart.save();
    return cart;
  }
}
