import { Body, Controller, Param, Post } from '@nestjs/common';

import type { IHUser } from 'src/Models/UserModel';
import { User } from 'src/Common/Decorator/User.Decorator';
import { CreateOrderDto } from 'src/order/dto/create-order.dto';
import { OrderService } from './Order.Service';
import { createOrderDTO } from './Order.DTO';
import { Types } from 'mongoose';

@Controller('order')
export class orderController {
  constructor(private readonly _orderService: OrderService) {}
  @Post()
  //Auth([UserRoll.Admin])
  createorder(@Body() body: createOrderDTO, @User() user: IHUser) {
    return this._orderService.createOrder(body, user);
  }
  @Post('stripe/:id')
  //Auth([UserRoll.Admin])
  paymentWithStripe(@User() user: IHUser, @Param('id') id: Types.ObjectId) {
    return this._orderService.paymentWithStripe(user, id);
  }
  @Post('webhook')
  webhook(@Body() body: any) {
    return this._orderService.webhook(body);
  }

  @Post('refund/:id')
  refund(@Param('id') id: Types.ObjectId, @User() user: IHUser) {
    return this._orderService.refund(id, user);
  }
}
