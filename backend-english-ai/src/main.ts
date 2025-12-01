import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import compression from 'compression';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // 🔥 OPTIMIZATION: Enable gzip compression for responses
  app.use(compression());
  
  // 🔥 OPTIMIZATION: CORS with credentials
  app.enableCors({
    origin: [
      'http://localhost:5173',
      'https://talkai-rho.vercel.app',
      'https://talkai-*.vercel.app', // Allow preview deployments
      process.env.FRONTEND_URL,
    ].filter(Boolean),
    credentials: true,
  });
  
  // 🔥 OPTIMIZATION: Set response timeout
  app.getHttpServer().setTimeout(60000);
  
  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`🚀 Server running on http://localhost:${port}`);
}
bootstrap();