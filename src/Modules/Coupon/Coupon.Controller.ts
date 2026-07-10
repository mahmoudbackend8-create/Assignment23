import { Body, Controller, Post } from '@nestjs/common';
import { CouponService } from './Coupon.Service';
import { createCouponDTO } from './Coupon.DTO';
import type { IHUser } from 'src/Models/UserModel';
import { User } from 'src/Common/Decorator/User.Decorator';

@Controller('coupon')
export class CouponController {
  constructor(private readonly _couponService: CouponService) {}
  @Post()
  //Auth([UserRoll.Admin])
  createCoupon(@Body() body: createCouponDTO, @User() user: IHUser) {
    return this._couponService.createCoupon(body, user);
  }
}
