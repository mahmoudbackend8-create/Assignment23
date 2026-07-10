import { Module } from "@nestjs/common";
import { ProductController } from "./Product.Controller";
import { ProductService } from "./Product.Service";
import { productModel } from "src/Models/ProductModel";
import { ProductRepo } from "src/Repo/Product.Dbrepo";
import { categortModel } from "src/Models/CategoryModel";
import { subCategortModel } from "src/Models/SubCategoryModel";
import { BrandModel } from "src/Models/BrandModel";
import { S3BucketService } from "src/Common/Services/S3BucketService";
import { UserRepo } from "src/Repo/User.Dbrepo";
import UserModel from "src/Models/UserModel";

@Module({
    imports:[productModel,categortModel,subCategortModel,BrandModel,UserModel],
    providers:[ProductService,ProductRepo,S3BucketService,UserRepo],
    controllers:[ProductController],
    exports:[]
})

export class ProductModule{}