
import { PipeTransform, Injectable, ArgumentMetadata, BadRequestException } from '@nestjs/common';

@Injectable()
export class ValidationPipe implements PipeTransform {
  transform(value: string, metadata: ArgumentMetadata) {
    if(value.length >10){
throw new BadRequestException("Value Exeeds")
    }
    return value;
  }
}
