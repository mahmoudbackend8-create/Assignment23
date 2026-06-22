import { Global, Module } from '@nestjs/common';


import { UserRepo } from 'src/Repo/User.Dbrepo';
import { ConfigService } from '@nestjs/config';
import { createClient } from 'redis';
import { RedisServices } from 'src/Common/Services/RedisService';
import { EmailService } from 'src/Common/Services/EmailService';
import { JwtService } from '@nestjs/jwt';
import { TokenService } from 'src/Common/Services/TokenService';
import { SecurityService } from 'src/Common/Services/ScurityService/SecurityService';
import { SecuiryModule } from '../Services/ScurityService/SecurityModule';
import UserModel from 'src/Models/UserModel';
@Global()
@Module({
  imports: [SecuiryModule,UserModel],

  providers: [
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

  exports: [RedisServices, TokenService, UserRepo, JwtService],
})
export class SharedModules {}
