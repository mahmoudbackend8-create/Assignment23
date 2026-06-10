import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { PORT } from './Config/ConfigService';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const port = PORT
  // console.log(process.env.PORT);
  
  await app.listen(port, () => {
    console.log(`server is running on port ${port}`);
  });
}
bootstrap();
