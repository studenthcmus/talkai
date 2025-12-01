import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import compression from 'compression';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  
  // Serve static files for audio
  app.useStaticAssets(join(__dirname, '..', 'uploads'), {
    prefix: '/uploads/',
  });
  
  // 🔥 OPTIMIZATION: Enable gzip compression for responses
  app.use(compression());
  
  // 🔥 OPTIMIZATION: CORS with credentials
  app.enableCors({
    origin: [
      'http://localhost:5173',
      'https://talkai-rho.vercel.app',
      process.env.FRONTEND_URL || '',
    ].filter(url => url !== ''),
    credentials: true,
  });
  
  // 🔥 OPTIMIZATION: Set response timeout
  app.getHttpServer().setTimeout(60000);
  
  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 Server running on http://localhost:${port}`);
}
bootstrap();