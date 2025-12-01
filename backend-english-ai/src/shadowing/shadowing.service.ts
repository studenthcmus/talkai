import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ShadowingExercise, ShadowingExerciseDocument, ShadowingAttempt, ShadowingAttemptDocument } from './schemas/shadowing.schema';
import { AzureSpeechService } from '../azure.service';
import { promises as fsPromises } from 'fs';

@Injectable()
export class ShadowingService {
  constructor(
    @InjectModel(ShadowingExercise.name) private exerciseModel: Model<ShadowingExerciseDocument>,
    @InjectModel(ShadowingAttempt.name) private attemptModel: Model<ShadowingAttemptDocument>,
    private azureService: AzureSpeechService,
  ) {}

  async createExercise(data: {
    title: string;
    description: string;
    level: string;
    audioUrl: string;
    transcript: string;
    duration: number;
    tags?: string[];
  }): Promise<ShadowingExerciseDocument> {
    const exercise = new this.exerciseModel(data);
    return exercise.save();
  }

  async getAllExercises(level?: string): Promise<ShadowingExerciseDocument[]> {
    const query = level ? { level, isActive: true } : { isActive: true };
    return this.exerciseModel.find(query).sort({ createdAt: -1 });
  }

  async getExerciseById(id: string): Promise<ShadowingExerciseDocument> {
    const exercise = await this.exerciseModel.findById(id);
    if (!exercise) {
      throw new NotFoundException('Exercise not found');
    }
    return exercise;
  }

  async submitAttempt(
    userId: string,
    exerciseId: string,
    audioFilePath: string,
  ): Promise<any> {
    // 1. Get exercise
    const exercise = await this.getExerciseById(exerciseId);

    // 2. Transcribe user's audio using Azure
    const audioBuffer = await fsPromises.readFile(audioFilePath);
    const audioBase64 = audioBuffer.toString('base64');
    
    // Get user transcription
    const userTranscript = await this.transcribeAudio(audioFilePath);

    // 3. Get pronunciation assessment
    const pronunciationResult = await this.azureService.assessPronunciation(
      audioFilePath,
      exercise.transcript,
    );

    // 4. Compare transcripts
    const comparisonResult = this.compareTranscripts(
      exercise.transcript,
      userTranscript,
      pronunciationResult,
    );

    // 5. Save attempt
    const attempt = new this.attemptModel({
      userId,
      exerciseId,
      userAudioUrl: audioFilePath, // In production, upload to cloud storage
      userTranscript,
      comparisonResult,
    });

    await attempt.save();

    // 6. Cleanup temp file
    try {
      await fsPromises.unlink(audioFilePath);
    } catch (err) {
      console.warn('Failed to cleanup audio file:', err);
    }

    return {
      attemptId: attempt._id,
      ...comparisonResult,
      exercise: {
        title: exercise.title,
        transcript: exercise.transcript,
      },
    };
  }

  async getUserAttempts(userId: string, exerciseId?: string): Promise<any[]> {
    const query = exerciseId ? { userId, exerciseId } : { userId };
    const attempts = await this.attemptModel.find(query).sort({ createdAt: -1 }).limit(50);

    return Promise.all(
      attempts.map(async (attempt) => {
        const exercise = await this.exerciseModel.findById(attempt.exerciseId);
        return {
          id: attempt._id,
          exerciseTitle: exercise?.title || 'Unknown',
          exerciseLevel: exercise?.level || 'unknown',
          overallScore: attempt.comparisonResult.overallScore,
          createdAt: (attempt as any).createdAt,
        };
      }),
    );
  }

  async getAttemptDetail(attemptId: string, userId: string): Promise<any> {
    const attempt = await this.attemptModel.findOne({ _id: attemptId, userId });
    if (!attempt) {
      throw new NotFoundException('Attempt not found');
    }

    const exercise = await this.exerciseModel.findById(attempt.exerciseId);
    if (!exercise) {
      throw new NotFoundException('Exercise not found');
    }
    
    return {
      attempt: {
        id: attempt._id,
        userTranscript: attempt.userTranscript,
        comparisonResult: attempt.comparisonResult,
        createdAt: (attempt as any).createdAt,
      },
      exercise: {
        title: exercise.title,
        transcript: exercise.transcript,
        audioUrl: exercise.audioUrl,
      },
    };
  }

  // Helper: Transcribe audio using Azure
  private async transcribeAudio(audioFilePath: string): Promise<string> {
    try {
      const result = await this.azureService.transcribeAudio(audioFilePath);
      return result.text || '';
    } catch (error) {
      console.error('Transcription error:', error);
      return '';
    }
  }

  // Helper: Compare transcripts and calculate scores
  private compareTranscripts(
    originalText: string,
    userText: string,
    pronunciationData: any,
  ): any {
    const originalWords = this.normalizeText(originalText).split(/\s+/);
    const userWords = this.normalizeText(userText).split(/\s+/);

    // Calculate word-level accuracy
    const detailedComparison: Array<{
      original: string;
      userSaid: string;
      isCorrect: boolean;
      pronunciationScore: number;
    }> = [];
    let matchedWords = 0;

    const maxLength = Math.max(originalWords.length, userWords.length);
    
    for (let i = 0; i < maxLength; i++) {
      const original = originalWords[i] || '';
      const userSaid = userWords[i] || '';
      const isCorrect = this.areWordsSimilar(original, userSaid);
      
      if (isCorrect) matchedWords++;

      // Get pronunciation score for this word from Azure data
      const wordPronScore = this.getWordPronunciationScore(pronunciationData, original, i);

      detailedComparison.push({
        original,
        userSaid,
        isCorrect,
        pronunciationScore: wordPronScore,
      });
    }

    const accuracyScore = Math.round((matchedWords / originalWords.length) * 100);

    // Extract scores from Azure pronunciation assessment
    const fluencyScore = pronunciationData?.NBest?.[0]?.PronunciationAssessment?.FluencyScore || 0;
    const pronunciationScore = pronunciationData?.NBest?.[0]?.PronunciationAssessment?.PronScore || 0;

    // Calculate overall score
    const overallScore = Math.round(
      (accuracyScore * 0.4) + (fluencyScore * 0.3) + (pronunciationScore * 0.3)
    );

    return {
      overallScore,
      accuracyScore,
      fluencyScore: Math.round(fluencyScore),
      pronunciationScore: Math.round(pronunciationScore),
      matchedWords,
      totalWords: originalWords.length,
      detailedComparison,
    };
  }

  private normalizeText(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .trim();
  }

  private areWordsSimilar(word1: string, word2: string): boolean {
    if (word1 === word2) return true;
    
    // Levenshtein distance for typo tolerance
    const distance = this.levenshteinDistance(word1, word2);
    const maxLength = Math.max(word1.length, word2.length);
    
    return distance <= Math.ceil(maxLength * 0.2); // 20% tolerance
  }

  private levenshteinDistance(str1: string, str2: string): number {
    const matrix: number[][] = [];

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1,
          );
        }
      }
    }

    return matrix[str2.length][str1.length];
  }

  private getWordPronunciationScore(pronunciationData: any, word: string, index: number): number {
    try {
      const words = pronunciationData?.NBest?.[0]?.Words || [];
      const wordData = words[index];
      return wordData?.PronunciationAssessment?.AccuracyScore || 0;
    } catch {
      return 0;
    }
  }
}
