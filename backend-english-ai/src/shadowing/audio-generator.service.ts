import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as sdk from 'microsoft-cognitiveservices-speech-sdk';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class AudioGeneratorService {
  constructor(private configService: ConfigService) {}

  /**
   * Generate audio file from text using Azure TTS
   * @param text - The text to convert to speech
   * @param filename - Output filename (without extension)
   * @param voice - Azure voice name (default: en-US-JennyNeural)
   * @returns Path to generated audio file
   */
  async generateAudio(
    text: string,
    filename: string,
    voice: string = 'en-US-JennyNeural'
  ): Promise<string> {
    // Ensure upload directory exists
    const uploadDir = path.join(process.cwd(), 'uploads', 'shadowing');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const speechConfig = sdk.SpeechConfig.fromSubscription(
      this.configService.get<string>('AZURE_SPEECH_KEY')!,
      this.configService.get<string>('AZURE_SPEECH_REGION')!
    );

    // Set voice
    speechConfig.speechSynthesisVoiceName = voice;

    // Configure output
    const outputPath = path.join(uploadDir, `${filename}.wav`);
    const audioConfig = sdk.AudioConfig.fromAudioFileOutput(outputPath);

    const synthesizer = new sdk.SpeechSynthesizer(speechConfig, audioConfig);

    return new Promise((resolve, reject) => {
      synthesizer.speakTextAsync(
        text,
        (result) => {
          synthesizer.close();
          if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
            // Return relative URL path
            resolve(`/uploads/shadowing/${filename}.wav`);
          } else {
            reject(new Error(`Speech synthesis failed: ${result.errorDetails}`));
          }
        },
        (error) => {
          synthesizer.close();
          reject(error);
        }
      );
    });
  }

  /**
   * Generate audio with SSML for more control
   */
  async generateAudioWithSSML(
    ssml: string,
    filename: string
  ): Promise<string> {
    const uploadDir = path.join(process.cwd(), 'uploads', 'shadowing');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const speechConfig = sdk.SpeechConfig.fromSubscription(
      this.configService.get<string>('AZURE_SPEECH_KEY')!,
      this.configService.get<string>('AZURE_SPEECH_REGION')!
    );

    const outputPath = path.join(uploadDir, `${filename}.wav`);
    const audioConfig = sdk.AudioConfig.fromAudioFileOutput(outputPath);
    const synthesizer = new sdk.SpeechSynthesizer(speechConfig, audioConfig);

    return new Promise((resolve, reject) => {
      synthesizer.speakSsmlAsync(
        ssml,
        (result) => {
          synthesizer.close();
          if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
            resolve(`/uploads/shadowing/${filename}.wav`);
          } else {
            reject(new Error(`SSML synthesis failed: ${result.errorDetails}`));
          }
        },
        (error) => {
          synthesizer.close();
          reject(error);
        }
      );
    });
  }

  /**
   * Get list of available Azure voices
   */
  getAvailableVoices(): string[] {
    return [
      'en-US-JennyNeural',      // Female, friendly
      'en-US-GuyNeural',        // Male, friendly
      'en-US-AriaNeural',       // Female, cheerful
      'en-US-DavisNeural',      // Male, professional
      'en-US-JaneNeural',       // Female, professional
      'en-GB-SoniaNeural',      // Female, British
      'en-GB-RyanNeural',       // Male, British
      'en-AU-NatashaNeural',    // Female, Australian
      'en-AU-WilliamNeural',    // Male, Australian
    ];
  }

  /**
   * Create SSML with custom speaking rate and pitch
   */
  createSSML(
    text: string,
    voice: string,
    rate: number = 0.9, // 0.5 to 2.0 (0.9 = slightly slower)
    pitch: string = '0%' // -50% to +50%
  ): string {
    return `
      <speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-US">
        <voice name="${voice}">
          <prosody rate="${rate}" pitch="${pitch}">
            ${text}
          </prosody>
        </voice>
      </speak>
    `;
  }
}
