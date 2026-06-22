import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
  UsePipes,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import multer from 'multer';
import { AuthDeco } from 'src/Common/Decorator/AuthDecorator';

import type { IRequestAuth } from 'src/Common/InterFace/RequestInterFace';
import {
  allowFileFormats,
  FileSizeValidationPipe,
} from 'src/Common/Pipe/fileValidation.pipe';
import { MulterOptions } from 'src/Common/Utils/MulterConfig';
import type { IHUser } from 'src/Models/UserModel';
import { UserService } from './userService';
import { User } from 'src/Common/Decorator/User.Decorator';
import { StorageApproachEnum } from 'src/Common/Enums/Multer';

@Controller('user')
export class UserController {
  constructor(private _userService: UserService) {}
  // @SetMetadata('TokenType', tokenTypeEnum.AccessToken) //we can delete it instead of ?? tokenTypeEnum.AccessToken; in authentication
  // @SetMetadata('Roles', [UserRole.User])
  // @UseGuards(AuthGuard, AuthorizationGuard)
  /*
  put all in function AuthDeco
  */
  @AuthDeco({})
  @Get()
  GetUser(@User() user: IHUser) {
    return { message: 'Done', User: user };
  }

  @AuthDeco({})
  @UsePipes(new FileSizeValidationPipe(allowFileFormats.img))
  @UseInterceptors(FileInterceptor('file', MulterOptions({})))
  @Post('Upload-Profile')
  async UploadFile(@Body() body: any, @User() User: IHUser) {
    const result = await this._userService.UploadProfilePic(body, User);
    return result;
    // return { message: 'Done', file };
  }

  @AuthDeco({})
  @UsePipes(new FileSizeValidationPipe(allowFileFormats.img))
  @UseInterceptors(
    FilesInterceptor(
      'files',
      5,
      MulterOptions({
        StorageApproach: StorageApproachEnum.Disk,
        fileSize: 25,
      }),
    ),
  )
  @Post('Upload-Cover-Pic')
  async UploadCoverFile(
    @UploadedFiles() files: Express.Multer.File[],
    @User() User: IHUser,
  ) {
    const result = await this._userService.UploadCoverPic(files, User);
    return result;
    // return { message: 'Done', file };
  }
}
