import { Body, Controller, Get, Req } from '@nestjs/common';
import { AppService } from './app.service';

@Controller("/app")
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('home{/:id}') //params optional
  getHello(@Body() requestAtt: any, @Req() req: any): string {
    console.log(req.params);

    return this.appService.getHello();
  }
}
