import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { PORT } from './Config/ConfigService';
import { logger, LoggerMiddleware } from './Common/MiddleWare/LoggerMiddleWare';
import { ValidationPipe } from '@nestjs/common';
import { ResponseInterceptor } from './Common/Interceptor/LoggingInterceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });

  const port = PORT;
  // console.log(process.env.PORT);
  app.useGlobalInterceptors(new ResponseInterceptor());
  await app.listen(port, () => {
    console.log(`server is running on port ${port}`);
  });
  app.use(logger); //use meddleware function not class in main
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
}
bootstrap();
