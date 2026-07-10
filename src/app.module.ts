import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthController } from './Modules/Auth/Auth.Controller';
import { AuthModules } from './Modules/Auth/Auth.module';
import { UserController } from './Modules/user/user.controller';
import { UserService } from './Modules/user/userService';
import { UserModule } from './Modules/user/user.module';
import { OrderModule } from './order/order.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { DB_URL_LOCAL } from './Config/ConfigService';
import { JwtModule } from '@nestjs/jwt';
import { User } from './Models/UserModel';
import { SharedModules } from './Common/Modules/SharedModule';
import { S3BucketService } from './Common/Services/S3BucketService';
import { BrandModule } from './Modules/Brand/Brand.Module';
import { CategoryModule } from './Modules/Category/Category.Module';
import { ProductModule } from './Modules/Product/Product.Module';
import { SubCategoryModule } from './Modules/SubCategory/SubCategory.Module';
import { CartModule } from './Modules/Cart/Cart.Module';
import { CouponModule } from './Modules/Coupon/Coupon.Module';
import { orderModule } from './Modules/Order/Order.Module';

@Module({
  imports: [
    SharedModules,
    AuthModules,
    UserModule,
    OrderModule,
    BrandModule,
    CategoryModule,
    ProductModule,
    CartModule,
    SubCategoryModule,
    CouponModule,
    orderModule,
    ConfigModule.forRoot({ envFilePath: ['.env.dev'], isGlobal: true }), //taking time
    JwtModule.register({ global: true }),

    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('DB_URL_LOCAL'),
        onConnectionCreate: (connection: Connection) => {
          connection.on('connected', () => console.log(' DB connected'));
          connection.on('open', () => console.log(' DB open'));
          connection.on('disconnected', () => console.log('DB disconnected'));
          connection.on('reconnected', () => console.log('DB reconnected'));
          connection.on('disconnecting', () =>
            console.log(' DB disconnecting'),
          );

          return connection;
        },
      }),
      inject: [ConfigService],
    }),
    /*
    MongooseModule.forRoot(process.env.DB_URL_LOCAL as string,{ onConnectionCreate: (connection: Connection) => 
     */
  ],
  controllers: [AppController],
  providers: [AppService, S3BucketService],
  exports: [],
})
export class AppModule {}
