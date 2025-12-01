import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ShadowingExerciseDocument = ShadowingExercise & Document;

@Schema({ timestamps: true })
export class ShadowingExercise {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true, enum: ['beginner', 'intermediate', 'advanced'] })
  level: string;

  @Prop({ default: '' })
  audioUrl: string;

  @Prop({ required: true })
  transcript: string;

  @Prop({ required: true })
  duration: number; // in seconds

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ default: true })
  isActive: boolean;
}

export const ShadowingExerciseSchema = SchemaFactory.createForClass(ShadowingExercise);

// User's shadowing attempt
export type ShadowingAttemptDocument = ShadowingAttempt & Document;

@Schema({ timestamps: true })
export class ShadowingAttempt {
  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  exerciseId: string;

  @Prop({ required: true })
  userAudioUrl: string;

  @Prop({ required: true })
  userTranscript: string;

  @Prop({ type: Object })
  comparisonResult: {
    overallScore: number; // 0-100
    accuracyScore: number; // Word accuracy
    fluencyScore: number;
    pronunciationScore: number;
    matchedWords: number;
    totalWords: number;
    detailedComparison: Array<{
      original: string;
      userSaid: string;
      isCorrect: boolean;
      pronunciationScore?: number;
    }>;
  };
}

export const ShadowingAttemptSchema = SchemaFactory.createForClass(ShadowingAttempt);
