import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import slugify from 'slugify';
import { DiscountEnum } from 'src/Common/Enums/DiscountEnum';
import { Brand } from './BrandModel';
import { Category } from './CategoryModel';
import { SubCategory } from './SubCategoryModel';

export interface IProduct {
  name: string;
  slug: string;
  descreption: string;
  price: number;
  priceDiscount: number;
  discount: {
    amount: number;
    disType: DiscountEnum;
  };
  stock: number;
  galarry: string[];
  category: Types.ObjectId;
  subCategory: Types.ObjectId;
  brand: Types.ObjectId;
  rating: {
    AVG: number;
    count: number;
  };
  isActive: boolean;
}
@Schema({
  _id: false,
})
export class DisSchema {
  @Prop({
    type: Number,
    required: true,
  })
  amount!: Number;
  @Prop({
    type: Number,
    enum: DiscountEnum,
  })
  disType!: Number;
}
export type IHProduct = HydratedDocument<IProduct>;
@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strictQuery: true,
})
export class Product implements IProduct {
  @Prop({
    type: String,
    required: true,
    unique: true,
    set: function (this: Product) {
      const slug = slugify(this.name);
      return slug;
    },
  })
  name!: string;
  @Prop({
    type: String,
    required: true,
    unique: true,
  })
  slug!: string;
  @Prop({
    type: Types.ObjectId,
    required: true,
    ref: Brand.name,
  })
  brand!: Types.ObjectId;
  @Prop({
    type: Types.ObjectId,
    required: true,
    ref: Category.name,
  })
  category!: Types.ObjectId;
  @Prop({
    type: Types.ObjectId,
    required: true,
    ref: SubCategory.name,
  })
  subCategory!: Types.ObjectId;
  @Prop({
    type: String,
    required: true,
  })
  descreption!: string;
  @Prop({
    type: DisSchema,
  })
  discount!: { amount: number; disType: DiscountEnum };
  @Prop({ type: [String] })
  galarry!: string[];
  @Prop({ type: Number, required: true })
  price!: number;
  @Prop({ type: Number, required: true })
  priceDiscount!: number;
  @Prop({ type: Number, default: 0 })
  stock!: number;
  @Prop({
    type: {
      AVG: Number,
      count: Number,
    },
  })
  rating!: { AVG: number; count: number };
  @Prop({ type: Boolean, default: true })
  isActive!: boolean;
}

const ProductSchema = SchemaFactory.createForClass(Product);
export const productModel = MongooseModule.forFeature([
  {
    name: Product.name,
    schema: ProductSchema,
  },
]);
