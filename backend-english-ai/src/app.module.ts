import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AzureSpeechService } from './azure.service';
import { IPAService } from './ipa.service';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { ShadowingModule } from './shadowing/shadowing.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/talkai'
    ),
    AuthModule,
    UserModule,
    ShadowingModule,
  ],
  controllers: [AppController],
  providers: [AppService, AzureSpeechService, IPAService],
  exports: [],
})
export class AppModule {}
