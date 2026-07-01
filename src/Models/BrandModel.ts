import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import slugify from 'slugify';

export interface IBrand {
  name: string;
  slug: string;
  image: string;
  isActive: boolean;
  logo: string;
}

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strictQuery: true,
})
export class Brand implements IBrand {
  @Prop({
    type: String,
    required: true,
    unique: true,
    set: function (this: Brand) {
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
  @Prop({ type: String })
  logo!: string;
}

const BrandSchema = SchemaFactory.createForClass(Brand);
export const BrandModel = MongooseModule.forFeature([
  {
    name: Brand.name,
    schema: BrandSchema,
  },
]);
