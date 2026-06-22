import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';
import { ZodType } from 'zod';

@Injectable()
export class ValidationPipe implements PipeTransform {
  constructor(private _Schema: ZodType) {}
  transform(value: string, metadata: ArgumentMetadata) {
    const { success, data, error } = this._Schema.safeParse(value);

    if (!success) {
      console.log(
        error.issues.map((ele) => {
          return { path: ele.path, message: ele.message };
        }),
      );
      //way will update
      throw new BadRequestException('ValidationError');
    }
  
    
    return data;
    //     if(value.length >10){
    // throw new BadRequestException("Value Exeeds")
    //     }
    // return value;
  }
}
