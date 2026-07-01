import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { S3BucketService } from "src/Common/Services/S3BucketService";
import { Brand } from "src/Models/BrandModel";
import slugify from 'slugify';



@Injectable()
export class BrandService{
    constructor(
        @InjectModel(Brand.name)
        private readonly _brandModel:Model<Brand>,
        private readonly _s3BucketService:S3BucketService
    ){}



      async createBrand(file: Express.Multer.File, bodyData: Partial<Brand>) {
    const NameExist = await this._brandModel.findOne({
      name: bodyData.name,
    });
    if (NameExist) {
      throw new BadRequestException('Brand Already Exist');
    }
    const key = await this._s3BucketService.UploadFile({
      file,
      path: `Brand/${bodyData.slug}`,
    });
    return await this._brandModel.create({
      name: bodyData.name,
      image: key,
      slug: slugify(bodyData.name as string), //instead of setter in categoryModule
    });
  }
  async updateBrand(
    id: string,
    file: Express.Multer.File,
    bodyData: Partial<Brand>,
  ) {
    const Brand = await this._brandModel.findById(id);
    if (!Brand) {
      throw new NotFoundException('Brand Not Found');
    }
    if (file) {
      if (Brand.image) {
        await this._s3BucketService.DeleteFile(Brand.image);
      }
      const Key = await this._s3BucketService.UploadFile({
        file,
        path: `Brand/${bodyData.name}`,
      });
      Brand.image = Key;
    }
    if (bodyData.name) {
      const NameExist = await this._brandModel.findOne({
        name: bodyData.name,
        _id: { $ne: id },
      });
      if (NameExist) {
        throw new BadRequestException('Brand Already Found');
      }
      Brand.name = bodyData.name;
      Brand.slug = slugify(bodyData.name);
      await Brand.save();
      return Brand;
    }
  }
  async GetAllBrands(brandId?: string) {
    const filter = brandId ? { brandId } : {};
    return await this._brandModel.find(filter).populate('brandId');
  }
  async GetBrandById(id:string){
    const Brand= await this._brandModel.findById(id).populate("brandId")
    if(!Brand){
      throw new NotFoundException("Brand Not Found")
    }
    return Brand
  }
  async DeleteBrand(id:string){
    const Brand = await this._brandModel.findById(id)
    if(!Brand){
      throw new NotFoundException("Brand not found")
    }
    await Brand.deleteOne()
    return {MSG:"Deleted"}
  }
}