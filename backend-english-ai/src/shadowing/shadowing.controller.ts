import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { ShadowingService } from './shadowing.service';
import { ShadowingSeederService } from './shadowing-seeder.service';
import { AudioGeneratorService } from './audio-generator.service';
import { ExternalContentService } from './external-content.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('shadowing')
export class ShadowingController {
  constructor(
    private shadowingService: ShadowingService,
    private seederService: ShadowingSeederService,
    private audioGenerator: AudioGeneratorService,
    private externalContent: ExternalContentService,
  ) {}

  // Get all exercises (with optional level filter)
  @Get('exercises')
  async getExercises(@Query('level') level?: string) {
    return this.shadowingService.getAllExercises(level);
  }

  // Get specific exercise
  @Get('exercises/:id')
  async getExercise(@Param('id') id: string) {
    return this.shadowingService.getExerciseById(id);
  }

  // Create new exercise (admin only - you can add admin guard later)
  @Post('exercises')
  async createExercise(@Body() data: any) {
    return this.shadowingService.createExercise(data);
  }

  // Submit user's shadowing attempt
  @Post('exercises/:id/submit')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(
    FileInterceptor('audio', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueName = `shadowing-${Date.now()}-${Math.round(Math.random() * 1e9)}.wav`;
          cb(null, uniqueName);
        },
      }),
    }),
  )
  async submitAttempt(
    @Param('id') exerciseId: string,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: any,
  ) {
    if (!file) {
      throw new Error('Audio file is required');
    }

    return this.shadowingService.submitAttempt(user.userId, exerciseId, file.path);
  }

  // Get user's attempt history
  @Get('attempts')
  @UseGuards(JwtAuthGuard)
  async getUserAttempts(
    @CurrentUser() user: any,
    @Query('exerciseId') exerciseId?: string,
  ) {
    return this.shadowingService.getUserAttempts(user.userId, exerciseId);
  }

  // Get detailed result of a specific attempt
  @Get('attempts/:id')
  @UseGuards(JwtAuthGuard)
  async getAttemptDetail(@Param('id') attemptId: string, @CurrentUser() user: any) {
    return this.shadowingService.getAttemptDetail(attemptId, user.userId);
  }

  // Seed sample exercises (for testing/demo)
  @Post('seed')
  async seedExercises() {
    return this.seederService.seedSampleExercises();
  }

  // Generate audio for exercise by ID
  @Post('exercises/:id/generate-audio')
  async generateAudioForExercise(@Param('id') id: string) {
    const exercise = await this.shadowingService.getExerciseById(id);
    
    const audioUrl = await this.audioGenerator.generateAudio(
      exercise.transcript,
      `exercise-${id}`,
      'en-US-JennyNeural'
    );
    
    // Update exercise with new audio URL
    await exercise.updateOne({ audioUrl });
    
    return { 
      message: 'Audio generated successfully', 
      audioUrl,
      exercise: {
        id: exercise._id,
        title: exercise.title,
      }
    };
  }

  // Generate audio for ALL exercises at once
  @Post('generate-all-audio')
  async generateAllAudio() {
    const exercises = await this.shadowingService.getAllExercises();
    const results: any[] = [];
    
    for (const exercise of exercises) {
      try {
        // Choose voice based on level
        let voice = 'en-US-JennyNeural'; // Default female voice
        if (exercise.level === 'advanced') {
          voice = 'en-US-GuyNeural'; // Male voice for advanced
        }
        
        const audioUrl = await this.audioGenerator.generateAudio(
          exercise.transcript,
          `exercise-${exercise._id}`,
          voice
        );
        
        await exercise.updateOne({ audioUrl });
        
        results.push({
          id: exercise._id,
          title: exercise.title,
          audioUrl,
          status: 'success'
        });
      } catch (error) {
        results.push({
          id: exercise._id,
          title: exercise.title,
          status: 'failed',
          error: error.message
        });
      }
    }
    
    return {
      message: `Generated audio for ${results.filter(r => r.status === 'success').length}/${exercises.length} exercises`,
      results
    };
  }

  // Generate exercises from free external APIs
  @Post('generate-from-apis')
  async generateFromAPIs(@Query('count') count: string = '10') {
    try {
      console.log(`📥 Request to generate ${count} exercises from APIs`);
      
      const exerciseData = await this.externalContent.generateExercisesFromAPIs(parseInt(count));
      
      if (!exerciseData || exerciseData.length === 0) {
        return {
          message: 'No exercises generated. Please check logs.',
          exercises: [],
        };
      }
      
      const savedExercises: any[] = [];
      for (const data of exerciseData) {
        try {
          const exercise = await this.shadowingService.createExercise({
            ...data,
            audioUrl: '', // Will use browser TTS
          });
          savedExercises.push(exercise);
        } catch (err) {
          console.error(`Failed to save exercise "${data.title}":`, err.message);
        }
      }
      
      return {
        message: `Generated ${savedExercises.length} exercises from external APIs`,
        exercises: savedExercises.map(e => ({
          id: e._id,
          title: e.title,
          level: e.level,
          source: e['source'],
        })),
      };
    } catch (error) {
      console.error('❌ Error in generateFromAPIs:', error);
      throw new Error(`Failed to generate exercises: ${error.message}`);
    }
  }

  // Get random word and its details
  @Get('word-of-the-day')
  async getWordOfDay() {
    const words = await this.externalContent.getRandomWords(1);
    if (words.length === 0) return { message: 'No words available' };
    
    const wordDetails = await this.externalContent.getWordDetails(words[0]);
    return wordDetails;
  }

  // Get random inspirational quote
  @Get('daily-quote')
  async getDailyQuote() {
    return this.externalContent.getRandomQuote();
  }

  // Clear all exercises (use with caution)
  @Post('clear')
  async clearExercises() {
    return this.seederService.clearAllExercises();
  }
}
