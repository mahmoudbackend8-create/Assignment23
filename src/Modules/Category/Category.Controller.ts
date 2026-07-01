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
import { CategoryService } from './Category.Service';
import { Category, ICategory } from 'src/Models/CategoryModel';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('category')
export class CategoryController {
  constructor(private readonly _categoryService: CategoryService) {}
  @Post()
  @UseInterceptors(FileInterceptor('image'))
  async CreateCategory(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: Partial<ICategory>,
  ) {
    return await this._categoryService.createCategory(file, body);
  }

  @Get()
  async getAllCategories(@Query('categoryId') categoryId?: string) {
    return await this._categoryService.GetAllCategories(categoryId);
  }

  @Get('/:id')
  async getCategoryById(@Param('id') id: string) {
    return await this._categoryService.GetCategoryById(id);
  }
  @Patch('/:id')
  @UseInterceptors(FileInterceptor('image'))
  async UpdateCategory(
    @Param() id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: Partial<Category>,
  ) {
    return await this._categoryService.updateCategory(id, file, body);
  }
  @Delete('id')
  async deleteCategory(@Param('id') id: string) {
    return await this._categoryService.DeleteCategory(id);
  }
}
