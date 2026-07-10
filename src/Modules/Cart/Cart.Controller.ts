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
import { CartService } from './Cart.Service';
import { Cart, ICart } from 'src/Models/CartModel';
import { FileInterceptor } from '@nestjs/platform-express';
import { CreateCartDTO, updateProductQuantityDTO } from './CreateCartDTO';
import { User } from 'src/Common/Decorator/User.Decorator';
import type { IHUser } from 'src/Models/UserModel';
import { Types } from 'mongoose';

@Controller('Cart')
export class CartController {
  constructor(private readonly _CartService: CartService) {}
  @Post()
  async CreateCart(@Body() body: CreateCartDTO, @User() User: IHUser) {
    return await this._CartService.createCart(User, body);
  }

  @Delete(':productId')
  removeProductFromCart(
    @Param('productId') productId: Types.ObjectId,
    @User() User: IHUser,
  ) {
    return this._CartService.removeProductFromCart(User, productId);
  }

  @Patch()
  updateProductQuantity(
    @Body() body: updateProductQuantityDTO,
    @User() user: IHUser,
  ) {
    return this._CartService.updateProductQuantityDTO(user, body);
  }

  // @Get()
  // async getAllCategories(@Query('CartId') CartId?: string) {
  //   return await this._CartService.GetAllCategories(CartId);
  // }

  // @Get('/:id')
  // async getCartById(@Param('id') id: string) {
  //   return await this._CartService.GetCartById(id);
  // }
  // @Patch('/:id')
  // @UseInterceptors(FileInterceptor('image'))
  // async UpdateCart(
  //   @Param() id: string,
  //   @UploadedFile() file: Express.Multer.File,
  //   @Body() body: Partial<Cart>,
  // ) {
  //   return await this._CartService.updateCart(id, file, body);
  // }
  // @Delete('id')
  // async deleteCart(@Param('id') id: string) {
  //   return await this._CartService.DeleteCart(id);
  // }
}
