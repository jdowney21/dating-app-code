import 'dotenv/config'; // must be first — loads .env before anything else reads process.env
// Some machines (antivirus / SSL interception) need cert verification off for
// outbound HTTPS such as S3 uploads. Opt in with ALLOW_INSECURE_TLS=true in
// dating-backend/.env on that machine only; never enable it on a real server.
if (process.env.ALLOW_INSECURE_TLS === 'true') {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.useGlobalFilters(new HttpExceptionFilter());
  await app.listen(3000);
}
bootstrap();
