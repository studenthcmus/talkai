import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AzureSpeechService } from './azure.service';
import { IPAService } from './ipa.service'; // <--- Import IPA Service

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  controllers: [AppController],
  providers: [AppService, AzureSpeechService, IPAService],
})
export class AppModule {}
