import type { Model, ObjectId, Types } from 'mongoose';
import DBRepo from './DB.Repo';
import { InjectModel } from '@nestjs/mongoose';

import { Injectable } from '@nestjs/common';
import { Order } from 'src/Models/OrderModel';

@Injectable()
export class OrderRepo extends DBRepo<Order> {
  constructor(@InjectModel(Order.name) OrderModel: Model<Order>) {
    super(OrderModel);
  }
}
