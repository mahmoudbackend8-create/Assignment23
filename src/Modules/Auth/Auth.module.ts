import { Global, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AuthController } from './Auth.Controller';
import { AuthService } from './Auth.Service';
import UserModel from 'src/Models/UserModel';
import { UserRepo } from 'src/Repo/User.Dbrepo';
import { ConfigService } from '@nestjs/config';
import { createClient } from 'redis';
import { RedisServices } from 'src/Common/Services/RedisService';
import { EmailService } from 'src/Common/Services/EmailService';
import { JwtService } from '@nestjs/jwt';
import { TokenService } from 'src/Common/Services/TokenService';
import { SecurityService } from 'src/Common/Services/ScurityService/SecurityService';
import {
  logger,
  LoggerMiddleware,
} from 'src/Common/MiddleWare/LoggerMiddleWare';

@Module({
  imports: [UserModel], //bug// when use SharedModules // gives me error
  controllers: [AuthController],
  providers: [
    AuthService,
    UserRepo,

    {
      provide: 'Redis_Client',
      useFactory: async (ConfigService: ConfigService) => {
        const client = createClient({ url: ConfigService.get('REDIS_URL') });
        client.on('error', (err) => {
          console.log('Redis Error');
          console.log(err);
        });

        await client.connect();
        console.log('Redis Connected');

        return client;
      },
      inject: [ConfigService],
    },
    RedisServices,
    EmailService,
    ConfigService,
    JwtService,
    TokenService,
    SecurityService,
  ],

  exports: [AuthService, TokenService],
})
export class AuthModules implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware, logger).forRoutes('Auth/SignUp'); //URL
    consumer.apply(logger).forRoutes(AuthController);
    consumer.apply(logger).exclude('Auth/SignUp');
  }
}
/*

import { Module } from '@nestjs/common';
import { AuthController } from './Auth.Controller';
import { AuthService } from './Auth.Service';
import UserModel from 'src/Models/UserModel';
import { UserRepo } from 'src/Repo/User.Dbrepo';
import { ConfigService } from '@nestjs/config';
import { createClient } from 'redis';
import { RedisServices } from 'src/Common/Services/RedisService';
import { EmailService } from 'src/Common/Services/EmailService';
import { JwtService } from '@nestjs/jwt';
import { TokenService } from 'src/Common/Services/TokenService';
import { SecurityService } from 'src/Common/Services/ScurityService/SecurityService';
import { SharedModules } from 'src/Common/Modules/SharedModule';

@Module({
  // imports: [UserModel,SecurityService],
  imports: [SharedModules],
  controllers: [AuthController],
  providers: [
    AuthService,
    // UserRepo,

    // {
    //   provide: 'Redis_Client',
    //   useFactory: async (ConfigService: ConfigService) => {
    //     const client = createClient({ url: ConfigService.get('REDIS_URL') });
    //     client.on('error', (err) => {
    //       console.log('Redis Error');
    //       console.log(err);
    //     });

    //     await client.connect();
    //     console.log('Redis Connected');

    //     return client;
    //   },
    //   inject:[ConfigService]
    // },
    // RedisServices,
    EmailService,
    ConfigService,
    // JwtService,
    // TokenService,
    SecurityService,
  ],

  // exports: [AuthService, TokenService],
})
export class AuthModules {}
//all comments beacuase of we made shared module

*/
