import { Type } from 'class-transformer';
import {
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  Length,
  Max,
  Min,
  Validate,
} from 'class-validator';
import { CouponValidator } from 'src/Common/Decorator/CouponDecorator';

export class createCouponDTO {
  @IsString()
  @IsNotEmpty()
  @Length(3, 50)
  code!: string;

  @IsPositive()
  @IsNumber()
  @IsNotEmpty()
  @Min(1)
  @Max(100)
  amount!: number;

  @IsDate()
  @Type(() => Date)
  @IsNotEmpty()
  @Validate(CouponValidator)//from decorator CustomValidation Coupon
  fromDate!: Date;

  @IsDate()
  @Type(() => Date)
  @IsNotEmpty()
  toDate!: Date;
}
