import {
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  Min,
} from 'class-validator';
import { Types } from 'mongoose';

export class CreateCartDTO {
  @IsNumber()
  @IsNotEmpty()
  @IsPositive()
  @Min(1)
  quantity!: number;

  @IsMongoId()
  productId!: Types.ObjectId;
}





export class updateProductQuantityDTO extends CreateCartDTO{}





