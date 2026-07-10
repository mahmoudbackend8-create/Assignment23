import { Module } from '@nestjs/common';

import { S3BucketService } from 'src/Common/Services/S3BucketService';
import { CartModel } from 'src/Models/CartModel';
import UserModel from 'src/Models/UserModel';
import { CartService } from './Cart.Service';
import { CartController } from './Cart.Controller';
import { TokenService } from 'src/Common/Services/TokenService';
import { UserRepo } from 'src/Repo/User.Dbrepo';
import { JwtService } from '@nestjs/jwt';
import { CartRepo } from 'src/Repo/Cart.Repo';
import { ProductRepo } from 'src/Repo/Product.Dbrepo';
import { productModel } from 'src/Models/ProductModel';
import { BrandModel } from 'src/Models/BrandModel';
import { subCategortModel } from 'src/Models/SubCategoryModel';
import { categortModel } from 'src/Models/CategoryModel';

@Module({
  imports: [
    UserModel,
    CartModel,
    productModel,
    categortModel,
    subCategortModel,
    BrandModel,
  ],
  providers: [
    CartService,
    S3BucketService,
    TokenService,
    UserRepo,
    CartRepo,
    ProductRepo,
  ],
  controllers: [CartController],
  exports: [],
})
export class CartModule {}
