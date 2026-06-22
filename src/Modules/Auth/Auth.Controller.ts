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
  UseInterceptors,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AuthService } from './Auth.Service';
import { AppService } from 'src/app.service';
import {
  ConfirmEmail,
  LoginDto,
  ResendConfirmEmail,
  SignUpDto,
  SignUpQueryDto,
  signUpWithGmailDTO,
} from './DTO/AuthDto';
// import { ValidationPipe } from 'src/Common/Pipe/Validation.Pipe';
import { SignUpSchema } from './Auth.Validation';
import { UserService } from '../user/userService';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import type { Response } from 'express';
import { User } from 'src/Models/UserModel';
import { ResponseInterceptor } from 'src/Common/Interceptor/LoggingInterceptor';
import { delay, of } from 'rxjs';

@Controller('Auth')
export class AuthController {
  constructor(
    private readonly _AuthService: AuthService,
    @InjectModel(User.name) //missed
    private _UserRepo: Model<User>,
  ) {}
  // @Get()
  // async GetAuth() {
  //   return await this._AuthService.GetAuthPage();
  // }
  @UsePipes(
    new ValidationPipe({
      stopAtFirstError: true, //not used
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  )
  @HttpCode(HttpStatus.ACCEPTED)
  @Post('/SignUp')
  async SignUp(
    // @Body(new ValidationPipe(SignUpSchema.body))
    @Body() // new ValidationPipe({
    //   stopAtFirstError: true, //not used
    Body //   whitelist: true,
    //   forbidNonWhitelisted: true,
    // }),//(reed the line of the function)forbidNonWhitelisted ( GivesErr if data not exist in DTO) - whitelist (delete extra data not exist in DTO)
    : SignUpDto,

    // query: SignUpQueryDto,
  ) {
    const result = await this._AuthService.SignUp(Body);
    return { message: 'Done', result };
  }
  @UseInterceptors(ResponseInterceptor)//we will use it global
  @Post('LogIn')
  async LogIn(@Body() body: LoginDto) {
    const result = await this._AuthService.Login(body);
    // return of({ message: 'Done', result }).pipe(delay(6000));
    return result; // because we make shape in interceptor having same shape
  }
  @Post('ConfirmEmail')
  async ConfirmEmail(@Body() body: ConfirmEmail) {
    const result = await this._AuthService.ConfirmEmail(body);
    return { message: 'Done', result };
  }
  @Post('ResendConfirmEmail')
  async ResendConfirmEmail(@Body() body: ResendConfirmEmail) {
    const result = await this._AuthService.resendOTPConfirmEmail(body.Email);
    return { message: 'Done', result };
  }
  @Post('/SignUp/Gmail')
  async signUpWithGmail(
    @Body() body: signUpWithGmailDTO,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this._AuthService.signUpWithGmail(body.idToken);
    res.status(result.status);
    return { message: 'Done', result };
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

/*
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


  ////

    SignUp(
    // @Body(new ValidationPipe(SignUpSchema.body))
    @Body() // new ValidationPipe({
    //   whitelist: true,
    Body //   stopAtFirstError: true, //not used
    //   forbidNonWhitelisted: true,
    // }),//(reed the line of the function)forbidNonWhitelisted ( GivesErr if data not exist in DTO) - whitelist (delete extra data not exist in DTO)
    : SignUpDto,
    @Query()
    query: SignUpQueryDto,
  ) {
    return Body;
  }
*/
