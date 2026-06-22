import multer, { FileFilterCallback } from 'multer';
import { StorageApproachEnum } from '../Enums/Multer';
import { allowFileFormats } from '../Pipe/fileValidation.pipe';
import { tmpdir } from 'os';
import { randomUUID } from 'crypto';
import { BadRequestException } from '@nestjs/common';
import type{ MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';

export function fileFilter(allowFileFormats: string[]) {
  return (
    req: Request,
    file: Express.Multer.File,
    cb: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    if (!allowFileFormats.includes(file.mimetype)) {
      return cb(new BadRequestException('invalid file'), false);
    }
    return cb(null, true);
  };
}

export function MulterOptions({
  StorageApproach = StorageApproachEnum.Memory,
  allowFileFormat = allowFileFormats.img,
  fileSize = 5,
}: {
  StorageApproach?: StorageApproachEnum;
  allowFileFormat?: string[];
  fileSize?: number;
}): MulterOptions {
  const storage =
    StorageApproach == StorageApproachEnum.Memory
      ? multer.memoryStorage()
      : multer.diskStorage({
          destination(req, file, callback) {
            callback(null, tmpdir());
          },
          filename(req, file, callback) {
            callback(null, `${randomUUID()}_${file.originalname}`);
          },
        });

  return {
    storage,
    fileFilter: fileFilter(allowFileFormat),
    limits: { fileSize: fileSize * 1024 * 1024 },
  };
}
