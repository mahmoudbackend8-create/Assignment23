import type { Model, ObjectId, Types } from 'mongoose';
import DBRepo from './DB.Repo';
import { InjectModel } from '@nestjs/mongoose';

import { Injectable } from '@nestjs/common';
import { Cart } from 'src/Models/CartModel';

@Injectable()
export class CartRepo extends DBRepo<Cart> {
  constructor(@InjectModel(Cart.name) CartModel: Model<Cart>) {
    super(CartModel);
  }
}
