import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { PayMentMethod } from 'src/Common/Enums/OrderEnum';

export class createOrderDTO {
  @IsString()
  @IsNotEmpty()
  phone!: string;

  @IsString()
  @IsNotEmpty()
  address!: string;

  @IsString()
  @IsOptional()
  couponCode!: string;

  @IsEnum(PayMentMethod)
  @IsNotEmpty()
  paymentMethod!: PayMentMethod;
}
