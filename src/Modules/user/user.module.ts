import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './userService';
import { AuthModules } from '../Auth/Auth.module';
import { S3BucketService } from 'src/Common/Services/S3BucketService';
import { categortModel } from 'src/Models/CategoryModel';
import { SharedModules } from 'src/Common/Modules/SharedModule';

@Module({
  controllers: [UserController],
  providers: [UserService, S3BucketService],
  imports: [SharedModules, categortModel],
})
export class UserModule {}
/*

import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './userService';
import { AuthModules } from '../Auth/Auth.module';
import { SharedModules } from 'src/Common/Modules/SharedModule';

@Module({
  controllers: [UserController],
  providers: [UserService],
  // imports: [AuthModules],
  imports: [SharedModules],
})
export class UserModule {}
*/
