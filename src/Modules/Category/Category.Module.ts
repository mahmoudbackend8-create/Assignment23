import { Module } from "@nestjs/common";
import { CategoryController } from "./Category.Controller";
import { CategoryService } from "./Category.Service";
import { categortModel } from "src/Models/CategoryModel";
import { S3BucketService } from "src/Common/Services/S3BucketService";

@Module({
    imports:[categortModel],
    providers:[CategoryService,S3BucketService],
    controllers:[CategoryController],
    exports:[]
})

export class CategoryModule{}