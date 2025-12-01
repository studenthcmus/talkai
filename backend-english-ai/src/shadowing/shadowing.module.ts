import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ShadowingController } from './shadowing.controller';
import { ShadowingService } from './shadowing.service';
import { ShadowingSeederService } from './shadowing-seeder.service';
import { AudioGeneratorService } from './audio-generator.service';
import { ExternalContentService } from './external-content.service';
import { ShadowingExercise, ShadowingExerciseSchema, ShadowingAttempt, ShadowingAttemptSchema } from './schemas/shadowing.schema';
import { AzureSpeechService } from '../azure.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ShadowingExercise.name, schema: ShadowingExerciseSchema },
      { name: ShadowingAttempt.name, schema: ShadowingAttemptSchema },
    ]),
  ],
  controllers: [ShadowingController],
  providers: [
    ShadowingService, 
    ShadowingSeederService, 
    AudioGeneratorService,
    ExternalContentService,
    AzureSpeechService
  ],
  exports: [ShadowingService],
})
export class ShadowingModule {}
