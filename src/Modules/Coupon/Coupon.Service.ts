import { ConflictException, Injectable } from '@nestjs/common';
import { CouponRepo } from 'src/Repo/Coupon.Repo';
import { UserRepo } from 'src/Repo/User.Dbrepo';
import { createCouponDTO } from './Coupon.DTO';
import { IHUser } from 'src/Models/UserModel';

@Injectable()
export class CouponService {
  constructor(
    private readonly _couponRepo: CouponRepo,
    private readonly _userRepo: UserRepo,
  ) {}
  async createCoupon(body: createCouponDTO, user: IHUser) {
    const { amount, code, fromDate, toDate } = body;
    const CouponExist = await this._couponRepo.findOne({
      filter: { code: code.toLowerCase() },
    });
    if (!CouponExist) {
      throw new ConflictException('Coupon already exist');
    }
    const newCoupon = await this._couponRepo.Create({
      data: { amount, code, fromDate, toDate },
    });
    return newCoupon;
  }
}
