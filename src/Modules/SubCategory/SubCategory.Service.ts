import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { S3BucketService } from 'src/Common/Services/S3BucketService';
import { SubCategory } from 'src/Models/SubCategoryModel';
import slugify from 'slugify';
import { Category } from 'src/Models/CategoryModel';

@Injectable()
export class SubCategoryService {
  constructor(
    @InjectModel(SubCategory.name)
    private readonly _subCategoryModel: Model<SubCategory>,
     @InjectModel(Category.name)
    private readonly _categoryModel: Model<Category>,
    private readonly _s3BucketService: S3BucketService,
  ) {}

  async createSubCategory(
    file: Express.Multer.File,
    bodyData: Partial<SubCategory>,
  ) {
    const NameExist = await this._subCategoryModel.findOne({
      name: bodyData.name,
    });
    if (NameExist) {
      throw new BadRequestException('SubCategory Already Exist');
    }
    const key = await this._s3BucketService.UploadFile({
      file,
      path: `SubCategory/${bodyData.slug}`,
    });
    return await this._subCategoryModel.create({
      name: bodyData.name,
      image: key,
      slug: slugify(bodyData.name as string), //instead of setter in categoryModule
    });
  }
  async updateSubCategory(
    id: string,
    file: Express.Multer.File,
    bodyData: Partial<SubCategory>,
  ) {
    const SubCategory = await this._subCategoryModel.findById(id);
    if (!SubCategory) {
      throw new NotFoundException('SubCategory Not Found');
    }
    if (bodyData.categoryId) {
      const Category = await this._categoryModel.findById(bodyData.categoryId);
      if (!Category) {
        throw new NotFoundException('Categort Not Found');
      }
      SubCategory.categoryId = bodyData.categoryId;
    }
    if (file) {
      if (SubCategory.image) {
        await this._s3BucketService.DeleteFile(SubCategory.image);
      }
      const Key = await this._s3BucketService.UploadFile({
        file,
        path: `SubCategory/${bodyData.name}`,
      });
      SubCategory.image = Key;
    }
    
    if (bodyData.name) {
      const NameExist = await this._subCategoryModel.findOne({
        name: bodyData.name,
        _id: { $ne: id },
      });
      if (NameExist) {
        throw new BadRequestException('SubCategory Already Found');
      }
      SubCategory.name = bodyData.name;
      SubCategory.slug = slugify(bodyData.name);
      await SubCategory.save();
      return SubCategory;
    }
  }
  async GetAllSubCategories(subCategoryId?: string) {
    const filter = subCategoryId ? { SubCategory } : {};
    return await this._subCategoryModel.find(filter).populate('SubCategory');
  }
  async GetSubCategoryById(id: string) {
    const SubCategory = await this._subCategoryModel
      .findById(id)
      .populate('SubCategory');
    if (!SubCategory) {
      throw new NotFoundException('SubCategory Not Found');
    }
    return SubCategory;
  }
  async DeleteSubCategory(id: string) {
    const SubCategory = await this._subCategoryModel.findById(id);
    if (!SubCategory) {
      throw new NotFoundException('SubCategory not found');
    }
    await SubCategory.deleteOne();
    return { MSG: 'Deleted' };
  }
}
