import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthController } from './Modules/Auth/Auth.Controller';
import { AuthModules } from './Modules/Auth/Auth.module';
import { UserController } from './Modules/user/user.controller';
import { User } from './Modules/user/user';
import { UserModule } from './Modules/user/user.module';
import { OrderModule } from './order/order.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    AuthModules,
    UserModule,
    OrderModule,
    ConfigModule.forRoot({ envFilePath: '.env.dev' }),
  ],
  controllers: [AppController, UserController],
  providers: [AppService, User],
  exports: [],
})
export class AppModule {}
