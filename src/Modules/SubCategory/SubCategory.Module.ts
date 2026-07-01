import { Module } from '@nestjs/common';
import { SubCategoryController } from './SubCategory.Controller';
import { SubCategoryService } from './SubCategory.Service';
import { subCategortModel } from 'src/Models/SubCategoryModel';
import { S3BucketService } from 'src/Common/Services/S3BucketService';
import { categortModel } from 'src/Models/CategoryModel';

@Module({
  imports: [subCategortModel,categortModel],
  providers: [SubCategoryService,S3BucketService],
  controllers: [SubCategoryController],
  exports: [],
})
export class SubCategoryModule {}
