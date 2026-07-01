import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { BrandService } from './Brand.Service';
import { FileInterceptor } from '@nestjs/platform-express';
import { Brand, IBrand } from 'src/Models/BrandModel';

@Controller('brand')
export class BrandController {
  constructor(private readonly _brandService: BrandService) {}



 @Post()
  @UseInterceptors(FileInterceptor('image'))
  async CreateBrand(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: Partial<IBrand>,
  ) {
    return await this._brandService.createBrand(file, body);
  }

  @Get()
  async getAllBrands(@Query('brandId') brandId?: string) {
    return await this._brandService.GetAllBrands(brandId);
  }

  @Get('/:id')
  async getBrandById(@Param('id') id: string) {
    return await this._brandService.GetBrandById(id);
  }
  @Patch('/:id')
  @UseInterceptors(FileInterceptor('image'))
  async UpdateBrand(
    @Param() id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: Partial<Brand>,
  ) {
    return await this._brandService.updateBrand(id, file, body);
  }
  @Delete('id')
  async deleteBrand(@Param('id') id: string) {
    return await this._brandService.DeleteBrand(id);
  }










}
