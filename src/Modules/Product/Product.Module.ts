import { Module } from "@nestjs/common";
import { ProductController } from "./Product.Controller";
import { ProductService } from "./Product.Service";
import { productModel } from "src/Models/ProductModel";
import { ProductRepo } from "src/Repo/Product.Dbrepo";
import { categortModel } from "src/Models/CategoryModel";
import { subCategortModel } from "src/Models/SubCategoryModel";
import { BrandModel } from "src/Models/BrandModel";
import { S3BucketService } from "src/Common/Services/S3BucketService";

@Module({
    imports:[productModel,categortModel,subCategortModel,BrandModel],
    providers:[ProductService,ProductRepo,S3BucketService],
    controllers:[ProductController],
    exports:[]
})

export class ProductModule{}