import { PartialType } from '@nestjs/mapped-types';
import { CreateProductDTO, discountDTO } from './CreateProduct.DTO';
import { IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';
//export class UpdateProductDTO extends PartialType(CreateProductDTO)  to be all items optional

export class UpdateProductDTO extends PartialType(CreateProductDTO) {
  @IsBoolean()
  @Type(() => Number)
  @Type(() => Boolean)
  isActive?: boolean | undefined;
  deleteImage?: string[];
}
