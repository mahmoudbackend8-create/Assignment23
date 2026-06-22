import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';
export const allowFileFormats = {
  img: ['image/jpeg', 'image/png'],
  video: ['Video/mp4'],
};
@Injectable()
export class FileSizeValidationPipe implements PipeTransform {
  constructor(private allowFileFormats: string[]) {}
  transform(value: any, metadata: ArgumentMetadata) {
    // "value" is an object containing the file's attributes and metadata
    console.log(value, metadata);
    if (!this.allowFileFormats.includes(value.mimetype)) {
      throw new  BadRequestException('inavlid type');
    }

    return true;
  }
}
