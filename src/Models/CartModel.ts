import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import slugify from 'slugify';
import { Product } from './ProductModel';
import { User } from './UserModel';

export interface ICart {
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
export class CartProduct {
  @Prop({ type: Types.ObjectId, ref: Product.name, required: true })
  productId!: Types.ObjectId;
  @Prop({ type: Number, required: true })
  quantity!: number;
  @Prop({ type: Number, required: true })
  finalPrice!: number;
}

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strictQuery: true,
})
export class Cart {
  @Prop({ type: [CartProduct] })
  products!: CartProduct[];
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  createdBy!: Types.ObjectId;
  @Prop({ type: Number, required: true })
  subTotal!: number;
  @Prop({ type: Date })
  deletedAt!: Date;
  @Prop({ type: Types.ObjectId, ref: User.name })
  deletedBy!: Types.ObjectId;
}

const CartSchema = SchemaFactory.createForClass(Cart);
CartSchema.pre('save', function () {
  this.subTotal = this.products.reduce(
    (total, product) => total + product.quantity * product.finalPrice,
    0,
  );
});

export const CartModel = MongooseModule.forFeature([
  {
    name: Cart.name,
    schema: CartSchema,
  },
]);
