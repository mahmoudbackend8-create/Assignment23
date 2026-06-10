import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseArrayPipe,
  ParseIntPipe,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import { AuthService } from './Auth.Service';
import { AppService } from 'src/app.service';
import { SignUpDto } from './DTO/SignUpDto';
import { ValidationPipe } from 'src/Common/Pipe/Validation.Pipe';

@Controller('Auth')
export class AuthController {
  constructor(private readonly _AuthService: AuthService) {}
  @Get()
  GetAuth() {
    return this._AuthService.GetAuthPage();
  }
  @HttpCode(HttpStatus.ACCEPTED)
  @Post('SignUp/:id')
  SignUp(
    @Body() bodyData: SignUpDto,
    @Body('Email') ee: any,
    @Param(
      'id',
      ValidationPipe,
    )
    dd: any, // transfere string to int - new ParseIntPipe({options}) - ParseBooleanPipe and all
    @Query('qq') ww: any,
    @Res({ passthrough: true }) res: any, //you will be controller of the shape of response
    //passthrough true -- if you didn.t return response - nest will do it (not use)
  ) {
    console.log(dd);
    // return "<h1>SignUp</h1>"

    return { dd };
  }
}
/*

    @Param(
      'id',
      new ParseIntPipe({
        exceptionFactory(error) {
          throw new BadRequestException('Test');
        },
      }),
    )

        @Param(
      'id',
      new ParseArrayPipe({
        separator: ',',
        items: String,
      }),
    )
*/
