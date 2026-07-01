import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import slugify from 'slugify';

export interface ICategory {
  name: string;
  slug: string;
  image: string;
  isActive: boolean;
}

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strictQuery: true,
})
export class Category implements ICategory {
  @Prop({
    type: String,
    required: true,
    unique: true,
    set: function (this: Category) {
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
}

const CategorySchema = SchemaFactory.createForClass(Category);
export const categortModel = MongooseModule.forFeature([
  {
    name: Category.name,
    schema: CategorySchema,
  },
]);
