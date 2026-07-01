import { Module } from "@nestjs/common";
import { BrandController } from "./Brand.Controller";
import { BrandService } from "./Brand.Service";
import { S3BucketService } from "src/Common/Services/S3BucketService";
import { BrandModel } from "src/Models/BrandModel";

@Module({
    imports:[BrandModel],
    providers:[BrandService,S3BucketService],
    controllers:[BrandController],
    exports:[]
})

export class BrandModule{}