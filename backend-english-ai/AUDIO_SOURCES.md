# Hướng dẫn sử dụng Audio APIs miễn phí cho Shadowing

## 🎯 Các nguồn Audio miễn phí tốt nhất:

### 1. **Google Text-to-Speech API** (Khuyên dùng)
- URL: https://cloud.google.com/text-to-speech
- 1 triệu ký tự miễn phí mỗi tháng
- Giọng đọc tự nhiên, nhiều giọng Anh-Mỹ, Anh-Anh
- Chất lượng cao, WaveNet voices

**Cách sử dụng:**
```javascript
// Install: npm install @google-cloud/text-to-speech
const textToSpeech = require('@google-cloud/text-to-speech');
const client = new textToSpeech.TextToSpeechClient();

async function generateAudio(text) {
  const request = {
    input: {text: text},
    voice: {languageCode: 'en-US', ssmlGender: 'NEUTRAL'},
    audioConfig: {audioEncoding: 'MP3'},
  };
  const [response] = await client.synthesizeSpeech(request);
  return response.audioContent; // Save this to file
}
```

### 2. **Amazon Polly** (Text-to-Speech)
- URL: https://aws.amazon.com/polly/
- 5 triệu ký tự miễn phí tháng đầu, sau đó 1 triệu/tháng
- Neural voices chất lượng cao
- Nhiều giọng: Matthew, Joanna, Amy, Brian...

### 3. **Microsoft Azure Speech** (Đã có trong project)
- URL: https://azure.microsoft.com/en-us/products/ai-services/text-to-speech
- 500,000 ký tự miễn phí/tháng
- Bạn đã có Azure key rồi, có thể dùng luôn!

### 4. **Free TTS APIs** (Không cần đăng ký)

#### VoiceRSS (Miễn phí 350 requests/ngày)
```bash
curl "http://api.voicerss.org/?key=YOUR_KEY&hl=en-us&src=Hello%20World"
```

#### ResponsiveVoice (Miễn phí với giới hạn)
```javascript
// Frontend only
responsiveVoice.speak("Hello World", "US English Female");
```

### 5. **Nguồn Audio có sẵn miễn phí:**

#### BBC Learning English
- URL: https://www.bbc.co.uk/learningenglish/
- Có API: http://www.bbc.co.uk/learningenglish/english/
- Audio chất lượng cao, có transcript

#### VOA Learning English  
- URL: https://learningenglish.voanews.com/
- Nhiều bài học với audio + transcript
- Tốc độ nói chậm, rõ ràng

#### Common Voice Dataset (Mozilla)
- URL: https://commonvoice.mozilla.org/en/datasets
- Dataset miễn phí, open source
- Hàng ngàn giờ audio với transcript

---

## 🚀 Script tự động tạo audio cho exercises:

### Option 1: Dùng Azure TTS (Recommended - Bạn đã có key)

```typescript
// Thêm vào shadowing-seeder.service.ts
import * as sdk from 'microsoft-cognitiveservices-speech-sdk';
import * as fs from 'fs';
import { ConfigService } from '@nestjs/config';

async generateAudioFromText(text: string, filename: string): Promise<string> {
  const speechConfig = sdk.SpeechConfig.fromSubscription(
    this.configService.get('AZURE_SPEECH_KEY'),
    this.configService.get('AZURE_SPEECH_REGION')
  );
  
  speechConfig.speechSynthesisVoiceName = 'en-US-JennyNeural'; // Natural voice
  
  const audioConfig = sdk.AudioConfig.fromAudioFileOutput(`./uploads/shadowing/${filename}.wav`);
  const synthesizer = new sdk.SpeechSynthesizer(speechConfig, audioConfig);
  
  return new Promise((resolve, reject) => {
    synthesizer.speakTextAsync(
      text,
      result => {
        synthesizer.close();
        if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
          resolve(`/uploads/shadowing/${filename}.wav`);
        } else {
          reject(new Error('Speech synthesis failed'));
        }
      },
      error => {
        synthesizer.close();
        reject(error);
      }
    );
  });
}
```

### Option 2: Dùng Google TTS

```bash
npm install @google-cloud/text-to-speech
```

```typescript
import * as textToSpeech from '@google-cloud/text-to-speech';
import * as fs from 'fs';
import * as util from 'util';

async generateAudioGoogle(text: string, filename: string): Promise<string> {
  const client = new textToSpeech.TextToSpeechClient();
  
  const request = {
    input: { text },
    voice: {
      languageCode: 'en-US',
      name: 'en-US-Neural2-J', // Female voice
      ssmlGender: 'FEMALE',
    },
    audioConfig: {
      audioEncoding: 'MP3',
      speakingRate: 0.9, // Slightly slower for learning
      pitch: 0,
    },
  };
  
  const [response] = await client.synthesizeSpeech(request);
  const writeFile = util.promisify(fs.writeFile);
  await writeFile(`./uploads/shadowing/${filename}.mp3`, response.audioContent, 'binary');
  
  return `/uploads/shadowing/${filename}.mp3`;
}
```

---

## 📝 Cách chạy seeder:

### 1. Seed mẫu với placeholder URLs:
```bash
curl -X POST http://localhost:3000/shadowing/seed
```

### 2. Sau đó generate audio thật:
Tạo script riêng để generate audio từ transcript:

```typescript
// scripts/generate-audio.ts
import { ShadowingSeederService } from './shadowing-seeder.service';

async function generateAllAudio() {
  const exercises = await exerciseModel.find();
  
  for (const exercise of exercises) {
    const audioPath = await generateAudioFromText(
      exercise.transcript,
      `exercise-${exercise._id}`
    );
    
    exercise.audioUrl = audioPath;
    await exercise.save();
  }
}
```

---

## 🎁 Audio samples miễn phí để test ngay:

Tôi đã thêm placeholder URLs trong seeder. Bạn có thể:

1. **Test với TTS ngay trên browser:**
   - Chrome: `speechSynthesis.speak(new SpeechSynthesisUtterance("Hello"))`
   - Không cần server

2. **Dùng Free TTS APIs:**
   ```javascript
   // VoiceRSS
   const audioUrl = `http://api.voicerss.org/?key=YOUR_KEY&hl=en-us&src=${encodeURIComponent(text)}`;
   
   // Google Translate TTS (không chính thức)
   const audioUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=${encodeURIComponent(text)}`;
   ```

3. **Upload audio có sẵn từ:**
   - YouTube Audio Library (miễn phí)
   - Freesound.org
   - Internet Archive

---

## ✅ Giải pháp tốt nhất cho bạn:

**Dùng Azure TTS luôn vì:**
- ✅ Bạn đã có key
- ✅ Chất lượng cao
- ✅ 500k ký tự/tháng miễn phí
- ✅ Tích hợp sẵn trong code

Tôi có thể tạo service tự động generate audio cho bạn không?
