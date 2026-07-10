import type { Model, ObjectId, Types } from 'mongoose';
import DBRepo from './DB.Repo';
import { InjectModel } from '@nestjs/mongoose';

import { Injectable } from '@nestjs/common';
import { Coupon } from 'src/Models/CouponModel';

@Injectable()
export class CouponRepo extends DBRepo<Coupon> {
  constructor(@InjectModel(Coupon.name) CouponModel: Model<Coupon>) {
    super(CouponModel);
  }
}
