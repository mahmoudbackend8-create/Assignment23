import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { S3BucketService } from 'src/Common/Services/S3BucketService';
import { Category } from 'src/Models/CategoryModel';
import slugify from 'slugify';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(Category.name)
    private readonly _categoryModel: Model<Category>,
    private readonly _s3BucketService: S3BucketService,
  ) {}

  async createCategory(file: Express.Multer.File, bodyData: Partial<Category>) {
    const NameExist = await this._categoryModel.findOne({
      name: bodyData.name,
    });
    if (NameExist) {
      throw new BadRequestException('Category Already Exist');
    }
    const key = await this._s3BucketService.UploadFile({
      file,
      path: `Category/${bodyData.slug}`,
    });
    return await this._categoryModel.create({
      name: bodyData.name,
      image: key,
      slug: slugify(bodyData.name as string), //instead of setter in categoryModule
    });
  }
  async updateCategory(
    id: string,
    file: Express.Multer.File,
    bodyData: Partial<Category>,
  ) {
    const Category = await this._categoryModel.findById(id);
    if (!Category) {
      throw new NotFoundException('Category Not Found');
    }
    if (file) {
      if (Category.image) {
        await this._s3BucketService.DeleteFile(Category.image);
      }
      const Key = await this._s3BucketService.UploadFile({
        file,
        path: `Category/${bodyData.name}`,
      });
      Category.image = Key;
    }
    if (bodyData.name) {
      const NameExist = await this._categoryModel.findOne({
        name: bodyData.name,
        _id: { $ne: id },
      });
      if (NameExist) {
        throw new BadRequestException('Category Already Found');
      }
      Category.name = bodyData.name;
      Category.slug = slugify(bodyData.name);
      await Category.save();
      return Category;
    }
  }
  async GetAllCategories(categoryId?: string) {
    const filter = categoryId ? { categoryId } : {};
    return await this._categoryModel.find(filter).populate('categoryId');
  }
  async GetCategoryById(id:string){
    const Category= await this._categoryModel.findById(id).populate("categoryId")
    if(!Category){
      throw new NotFoundException("Category Not Found")
    }
    return Category
  }
  async DeleteCategory(id:string){
    const Category = await this._categoryModel.findById(id)
    if(!Category){
      throw new NotFoundException("Category not found")
    }
    await Category.deleteOne()
    return {MSG:"Deleted"}
  }
}
