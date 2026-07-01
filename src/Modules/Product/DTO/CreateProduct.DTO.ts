import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { Types } from 'mongoose';
import { DiscountEnum } from 'src/Common/Enums/DiscountEnum';



export class discountDTO {
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  amount!: number;
  @IsEnum(DiscountEnum)
  @Type(() => Number)
  disType!: DiscountEnum;
}




export class CreateProductDTO {
  @IsString()
  @IsNotEmpty()
  name!: string;
  @IsString()
  @IsNotEmpty()
  descreption!: string;
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  price!: number;
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => discountDTO)
  discount?: discountDTO;
  @IsNumber()
  @IsOptional()
  @Min(0)
  @Type(() => Number)
  stock?: number;
  @IsString()
  @IsNotEmpty()
  category!: Types.ObjectId;
  @IsString()
  @IsNotEmpty()
  subCategory!: Types.ObjectId;
  @IsString()
  @IsNotEmpty()
  brand!: Types.ObjectId;
  @IsBoolean()
  isActive!:boolean
}
