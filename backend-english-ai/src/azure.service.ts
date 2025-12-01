import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as sdk from 'microsoft-cognitiveservices-speech-sdk';
import * as fs from 'fs';

@Injectable()
export class AzureSpeechService {
  constructor(private configService: ConfigService) {}

  async assessPronunciation(audioPath: string, referenceText: string): Promise<any> {
    const speechConfig = sdk.SpeechConfig.fromSubscription(
      this.configService.get<string>('AZURE_SPEECH_KEY')!,
      this.configService.get<string>('AZURE_SPEECH_REGION')!
    );

    // Enable detailed prosody assessment
    speechConfig.setProperty(sdk.PropertyId.SpeechServiceResponse_RequestWordLevelTimestamps, "true");

    // Cấu hình file âm thanh đầu vào
    const audioConfig = sdk.AudioConfig.fromWavFileInput(fs.readFileSync(audioPath));

    // Cấu hình chấm điểm NÂNG CAO với Phoneme-level
    const pronunciationConfig = new sdk.PronunciationAssessmentConfig(
      referenceText,
      sdk.PronunciationAssessmentGradingSystem.HundredMark,
      sdk.PronunciationAssessmentGranularity.Phoneme, // Chi tiết đến từng âm vị
      true // Enable miscue detection
    );

    const recognizer = new sdk.SpeechRecognizer(speechConfig, audioConfig);
    pronunciationConfig.applyTo(recognizer);

    return new Promise((resolve, reject) => {
      recognizer.recognizeOnceAsync((result) => {
        recognizer.close();

        if (result.reason === sdk.ResultReason.RecognizedSpeech) {
          const detail = sdk.PronunciationAssessmentResult.fromResult(result);
          
          // Extract detailed word-level and phoneme-level data
          const words = detail.detailResult.Words.map((word: any) => {
            return {
              Word: word.Word,
              AccuracyScore: word.PronunciationAssessment?.AccuracyScore || 0,
              ErrorType: word.PronunciationAssessment?.ErrorType || 'None',
              
              // 🔥 NEW: Phoneme-level details
              Phonemes: word.Phonemes?.map((phoneme: any) => ({
                Phoneme: phoneme.Phoneme,
                AccuracyScore: phoneme.PronunciationAssessment?.AccuracyScore || 0,
                NBestPhonemes: phoneme.PronunciationAssessment?.NBestPhonemes || []
              })) || [],
              
              // 🔥 NEW: Syllable information
              Syllables: word.Syllables?.map((syllable: any) => ({
                Syllable: syllable.Syllable,
                AccuracyScore: syllable.PronunciationAssessment?.AccuracyScore || 0,
                Grapheme: syllable.Grapheme
              })) || [],
              
              // Duration and timing
              Duration: word.Duration,
              Offset: word.Offset
            };
          });

          // 🔥 NEW: Calculate advanced metrics
          const prosodyScore = detail.prosodyScore || 0;
          const avgPhonemeAccuracy = this.calculateAvgPhonemeAccuracy(words);
          const speakingRate = this.calculateSpeakingRate(result.duration, words.length);
          const stressAccuracy = this.calculateStressAccuracy(words);

          resolve({
            // Basic scores
            score: detail.accuracyScore,
            fluency: detail.fluencyScore,
            completeness: detail.completenessScore,
            
            // 🔥 NEW: Advanced scores
            prosody: prosodyScore, // Intonation & rhythm
            phonemeAccuracy: avgPhonemeAccuracy,
            speakingRate: speakingRate, // Words per minute
            stressAccuracy: stressAccuracy,
            
            // Detailed word data
            words: words,
            
            // 🔥 NEW: Overall analysis
            analysis: {
              duration: result.duration,
              totalWords: words.length,
              errorCount: words.filter((w: any) => w.ErrorType !== 'None').length,
              avgWordAccuracy: words.reduce((sum: number, w: any) => sum + w.AccuracyScore, 0) / words.length,
              // Problem areas
              weakPhonemes: this.identifyWeakPhonemes(words),
              weakStress: this.identifyWeakStress(words)
            }
          });
        } else {
          reject("Không nhận diện được giọng nói (Audio quá ồn hoặc format sai)");
        }
      });
    });
  }

  // 🔥 NEW: Helper methods for advanced analysis
  private calculateAvgPhonemeAccuracy(words: any[]): number {
    let totalPhonemes = 0;
    let totalScore = 0;
    
    words.forEach(word => {
      if (word.Phonemes && word.Phonemes.length > 0) {
        word.Phonemes.forEach((phoneme: any) => {
          totalScore += phoneme.AccuracyScore;
          totalPhonemes++;
        });
      }
    });
    
    return totalPhonemes > 0 ? Math.round(totalScore / totalPhonemes) : 0;
  }

  private calculateSpeakingRate(durationMs: number, wordCount: number): number {
    const minutes = durationMs / 60000;
    return Math.round(wordCount / minutes);
  }

  private calculateStressAccuracy(words: any[]): number {
    // Calculate stress pattern accuracy based on syllable scores
    let totalSyllables = 0;
    let totalScore = 0;
    
    words.forEach(word => {
      if (word.Syllables && word.Syllables.length > 0) {
        word.Syllables.forEach((syllable: any) => {
          totalScore += syllable.AccuracyScore;
          totalSyllables++;
        });
      }
    });
    
    return totalSyllables > 0 ? Math.round(totalScore / totalSyllables) : 0;
  }

  private identifyWeakPhonemes(words: any[]): string[] {
    const phonemeScores = new Map<string, number[]>();
    
    words.forEach(word => {
      if (word.Phonemes) {
        word.Phonemes.forEach((phoneme: any) => {
          if (!phonemeScores.has(phoneme.Phoneme)) {
            phonemeScores.set(phoneme.Phoneme, []);
          }
          phonemeScores.get(phoneme.Phoneme)!.push(phoneme.AccuracyScore);
        });
      }
    });
    
    const weakPhonemes: string[] = [];
    phonemeScores.forEach((scores, phoneme) => {
      const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
      if (avg < 70) {
        weakPhonemes.push(phoneme);
      }
    });
    
    return weakPhonemes.slice(0, 5); // Top 5 weak phonemes
  }

  private identifyWeakStress(words: any[]): string[] {
    return words
      .filter(w => w.Syllables && w.Syllables.length > 1)
      .filter(w => {
        const avgScore = w.Syllables.reduce((sum: number, s: any) => sum + s.AccuracyScore, 0) / w.Syllables.length;
        return avgScore < 70;
      })
      .map(w => w.Word)
      .slice(0, 5); // Top 5 words with weak stress
  }

  // Transcribe audio without reference text (for shadowing)
  async transcribeAudio(audioPath: string): Promise<any> {
    const speechConfig = sdk.SpeechConfig.fromSubscription(
      this.configService.get<string>('AZURE_SPEECH_KEY')!,
      this.configService.get<string>('AZURE_SPEECH_REGION')!
    );

    const audioConfig = sdk.AudioConfig.fromWavFileInput(fs.readFileSync(audioPath));
    const recognizer = new sdk.SpeechRecognizer(speechConfig, audioConfig);

    return new Promise((resolve, reject) => {
      recognizer.recognizeOnceAsync((result) => {
        recognizer.close();

        if (result.reason === sdk.ResultReason.RecognizedSpeech) {
          resolve({ text: result.text });
        } else {
          reject(new Error('Speech recognition failed'));
        }
      });
    });
  }
}