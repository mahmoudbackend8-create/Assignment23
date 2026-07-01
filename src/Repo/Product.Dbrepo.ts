import type {
  Model,
  ObjectId,
  QueryFilter,
  QueryOptions,
  Types,
} from 'mongoose';
import DBRepo from './DB.Repo';

import { InjectModel } from '@nestjs/mongoose';

import { Injectable } from '@nestjs/common';
import { IHProduct, Product } from 'src/Models/ProductModel';
import { Category } from 'src/Models/CategoryModel';
import { ISubCategory, SubCategory } from 'src/Models/SubCategoryModel';
import { Brand } from 'src/Models/BrandModel';
import { DiscountEnum } from 'src/Common/Enums/DiscountEnum';

@Injectable()
export class ProductRepo extends DBRepo<IHProduct> {
  constructor(
    @InjectModel(Product.name) private _productModel: Model<IHProduct>,
    @InjectModel(Category.name) private _categoryModel: Model<Category>,
    @InjectModel(SubCategory.name)
    private _subCategoryModel: Model<SubCategory>,
    @InjectModel(Brand.name) private _brandModel: Model<Brand>,
  ) {
    super(_productModel);
  }

  async CheckProductExist(Id: Types.ObjectId): Promise<boolean> {
    return (await this.findOne({ filter: { _id: Id } })) != null;
  }
  async CheckCategory(id: Types.ObjectId) {
    return await this._categoryModel.findById(id);
  }
  async CheckSubCategory(id: Types.ObjectId, CategoryId?: Types.ObjectId) {
    const filter: QueryOptions<ISubCategory> = { _id: id };
    if (CategoryId) {
      filter.CategoryId = CategoryId;
    }
    return await this._subCategoryModel.findOne(filter);
  }
  async CheckBrand(id: Types.ObjectId) {
    return await this._brandModel.findById(id);
  }
  CalcPriceAfterDis(disType: DiscountEnum, price: number, amount: number) {
    let priceAfterDiscount: number = price;
    switch (disType) {
      case DiscountEnum.Static:
        priceAfterDiscount = price - amount;
        break;
      case DiscountEnum.Percentage:
        priceAfterDiscount = price - (price * amount) / 100;
    }
    return priceAfterDiscount;
  }
}
