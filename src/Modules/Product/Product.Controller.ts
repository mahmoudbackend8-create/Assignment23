import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { ProductService } from './Product.Service';
import { FilesInterceptor } from '@nestjs/platform-express';
import { CreateProductDTO } from './DTO/CreateProduct.DTO';
import { S3BucketService } from 'src/Common/Services/S3BucketService';
import { UpdateProductDTO } from './DTO/UpdateProduct.DTO';
import { Types } from 'mongoose';
import { User } from 'src/Common/Decorator/User.Decorator';
import type { IHUser } from 'src/Models/UserModel';

@Controller('Product')
export class ProductController {
  constructor(
    private readonly _productService: ProductService,
    private readonly _s3BucketService: S3BucketService,
  ) {}

  @Post('Create')
  @UseInterceptors(FilesInterceptor('Image', 5))
  async CreateProduct(
    @Body() Body: CreateProductDTO,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    const ImagesUpload = await this._s3BucketService.UploadFiles({
      files,
      path: 'Products',
    });
    return await this._productService.CreateProduct(Body, files);
  }
  @Patch('/:id')
  @UseInterceptors(FilesInterceptor('Images', 5))
  async updateProduct(
    @Param() id: Types.ObjectId,
    @Body() body: UpdateProductDTO,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    let ImagesUpload: string[] = [];
    if (files?.length) {
      ImagesUpload = await this._s3BucketService.UploadFiles({
        files,
        path: 'Products',
      });
    }
    return await this._productService.UpdateProduct(id, body, ImagesUpload);
  }

  @Patch('/wishList/:id')
  addToWishList(@Param("id") id:Types.ObjectId, @User() user:IHUser){
    return this._productService.addToWishList(id,user)
  }
}
