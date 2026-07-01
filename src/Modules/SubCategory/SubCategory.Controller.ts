import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { SubCategoryService } from './SubCategory.Service';
import { FileInterceptor } from '@nestjs/platform-express';
import { ISubCategory, SubCategory } from 'src/Models/SubCategoryModel';

@Controller('subCategory')
export class SubCategoryController {
  constructor(private readonly _subCategoryService: SubCategoryService) {}

  @Post()
  @UseInterceptors(FileInterceptor('image'))
  async CreateBrand(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: Partial<ISubCategory>,
  ) {
    return await this._subCategoryService.createSubCategory(file, body);
  }

  @Get()
  async getAllSubCategory(@Query('subCategory') subCategory?: string) {
    return await this._subCategoryService.GetAllSubCategories(subCategory);
  }

  @Get('/:id')
  async getSubCategoryById(@Param('id') id: string) {
    return await this._subCategoryService.GetSubCategoryById(id);
  }
  @Patch('/:id')
  @UseInterceptors(FileInterceptor('image'))
  async UpdateSubCategory(
    @Param() id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: Partial<SubCategory>,
  ) {
    return await this._subCategoryService.updateSubCategory(id, file, body);
  }
  @Delete('id')
  async deleteSubCategory(@Param('id') id: string) {
    return await this._subCategoryService.DeleteSubCategory(id);
  }
}
