import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import slugify from 'slugify';
import { Category } from './CategoryModel';

export interface ISubCategory {
  name: string;
  slug: string;
  image: string;
  isActive: boolean;
  categoryId: string;
}

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strictQuery: true,
})
export class SubCategory implements ISubCategory {
  @Prop({
    type: String,
    required: true,
    unique: true,
    set: function (this: SubCategory) {
      const slug = slugify(this.name);
      return slug;
    },
  })
  name!: string;
  @Prop({ type: String })
  image!: string;
  @Prop({
    type: String,
    required: true,
    unique: true,
  })
  slug!: string;
  @Prop({ type: Boolean, default: true })
  isActive!: boolean;

  @Prop({ type: String, required: true, ref: Category.name })
  categoryId!: string;
}

const SubCategorySchema = SchemaFactory.createForClass(SubCategory);
export const subCategortModel = MongooseModule.forFeature([
  {
    name: SubCategory.name,
    schema: SubCategorySchema,
  },
]);
