import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User } from 'src/Common/Decorator/User.Decorator';
import { Cart } from './CartModel';
import { Coupon } from './CouponModel';
import {
  OrderStatus,
  PayMentMethod,
  PaymentStatus,
} from 'src/Common/Enums/OrderEnum';

@Schema({
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
  strictQuery: true,
})
export class Order {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true })
  userId!: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: Cart.name, required: true })
  cart!: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: Coupon.name, required: true })
  coupon!: Types.ObjectId;
  @Prop({ type: Number, required: true })
  totalPrice!: number;
  @Prop({ type: String, required: true })
  phone!: string;
  @Prop({ type: String, ref: Coupon.name, required: true })
  address!: string;
  @Prop({ type: String, enum: PayMentMethod, required: true })
  paymentMethod!: PayMentMethod;
  @Prop({ type: String, enum: PaymentStatus, required: true })
  status!: PaymentStatus;
  @Prop({ type: Date, default: Date.now() + 3 * 24 * 60 * 60 * 1000 })
  arrivedAt!: Date;
  @Prop({
    type: {
      paidAt: Date,
      deliveredAt: Date,
      deliveredBy: { type: Types.ObjectId, ref: User.name },
      refundAt: Date,
      refundBy: { type: Types.ObjectId, ref: User.name },
    },
  })
  orderChanges!: any;
  @Prop({ type: String })
  paymentIntent!: string;
}
export const OrderShcema = SchemaFactory.createForClass(Order);
export type HOrderDoc = HydratedDocument<Order>;
export const OrderModel = MongooseModule.forFeature([
  { name: Order.name, schema: OrderShcema },
]);
