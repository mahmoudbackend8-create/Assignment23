import { Module } from '@nestjs/common';
import { CouponModel } from 'src/Models/CouponModel';
import UserModel from 'src/Models/UserModel';
import { CouponController } from './Coupon.Controller';
import { CouponService } from './Coupon.Service';
import { CouponRepo } from 'src/Repo/Coupon.Repo';
import { UserRepo } from 'src/Repo/User.Dbrepo';

@Module({
  imports: [UserModel, CouponModel],
  controllers: [CouponController],
  providers: [CouponService, CouponRepo, UserRepo],
})
export class CouponModule {}
