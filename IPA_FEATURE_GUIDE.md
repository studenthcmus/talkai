# 🔤 IPA TRANSCRIPTION FEATURE GUIDE

## 📋 Tổng Quan

Tính năng **IPA (International Phonetic Alphabet)** hiển thị phiên âm quốc tế cho cả phần User nói và AI trả lời, giúp học viên:
- ✅ Học cách phát âm chuẩn xác
- ✅ Hiểu rõ cách đọc từng từ theo chuẩn quốc tế
- ✅ So sánh phát âm thực tế với phiên âm chuẩn

---

## 🎯 Vị Trí Hiển Thị

### User Message (Tin nhắn của bạn)
```
┌──────────────────────────────────────┐
│ Can you help me study English       │ ← Text bạn nói
├──────────────────────────────────────┤
│ 🔤 IPA Transcription:                │
│ kæn juː help miː ˈstʌdi ˈɪŋɡlɪʃ    │ ← IPA của text bạn
│ ▶ View word-by-word IPA             │ ← Click để xem chi tiết
└──────────────────────────────────────┘
```

### AI Message (Tin nhắn AI)
```
┌──────────────────────────────────────┐
│ Of course! I'd be happy to help...  │ ← AI reply
├──────────────────────────────────────┤
│ 🔤 IPA Transcription:                │
│ ʌv kɔːrs aɪd biː ˈhæpi tuː help...  │ ← IPA của AI reply
│ ▶ View word-by-word IPA             │ ← Click để xem chi tiết
└──────────────────────────────────────┘
```

---

## 🎨 Design Features

### 1. **Color Coding**
- **User IPA**: Purple gradient background (darker) - `#ddd6fe → #ede9fe`
- **AI IPA**: Light purple background - `#f5f3ff → #faf5ff`
- Border: 1px solid purple variants
- IPA text: Bold purple `#5b21b6`

### 2. **Typography**
- Font: Segoe UI, Lucida Grande (with fallback)
- Size: 1.1rem for main IPA text
- Weight: 500 (medium)
- Line height: 1.6 for readability

### 3. **Collapsible Details**
Click "▶ View word-by-word IPA" để xem:
```
┌─────────────────────────────────────┐
│ can        you         help         │
│ kæn        juː         help         │
│                                     │
│ me         study       english      │
│ miː        ˈstʌdi      ˈɪŋɡlɪʃ     │
└─────────────────────────────────────┘
```

Grid layout: Auto-fill với min-width 120px

---

## 🔧 Backend Implementation

### IPA Service (`ipa.service.ts`)

**Dictionary-based approach:**
- 200+ common English words với IPA chuẩn
- Fallback rules cho từ không có trong dictionary
- Word-by-word mapping

**Example:**
```typescript
private ipaDict: Map<string, string> = new Map([
  ['hello', 'həˈloʊ'],
  ['you', 'juː'],
  ['help', 'help'],
  ['study', 'ˈstʌdi'],
  ['english', 'ˈɪŋɡlɪʃ'],
  // ... 200+ more
]);
```

### API Response Structure

**POST `/api/chat` returns:**
```json
{
  "transcription": "Can you help me study English",
  "reply": "Of course! I'd be happy to help...",
  "correction": null,
  "pronunciation_detail": { ... },
  
  "user_ipa": {
    "text": "Can you help me study English",
    "ipa": "kæn juː help miː ˈstʌdi ˈɪŋɡlɪʃ",
    "words": [
      { "word": "can", "ipa": "kæn" },
      { "word": "you", "ipa": "juː" },
      { "word": "help", "ipa": "help" },
      { "word": "me", "ipa": "miː" },
      { "word": "study", "ipa": "ˈstʌdi" },
      { "word": "english", "ipa": "ˈɪŋɡlɪʃ" }
    ]
  },
  
  "ai_ipa": {
    "text": "Of course! I'd be happy to help...",
    "ipa": "ʌv kɔːrs aɪd biː ˈhæpi tuː help...",
    "words": [
      { "word": "of", "ipa": "ʌv" },
      { "word": "course", "ipa": "kɔːrs" },
      { "word": "i'd", "ipa": "aɪd" },
      { "word": "be", "ipa": "biː" },
      { "word": "happy", "ipa": "ˈhæpi" },
      { "word": "to", "ipa": "tuː" },
      { "word": "help", "ipa": "help" }
    ]
  }
}
```

---

## 💻 Frontend Implementation

### renderIPA Function

```jsx
const renderIPA = useCallback((ipaData, role) => {
  if (!ipaData || !ipaData.ipa) return null;
  
  return (
    <div className={`ipa-transcription ${role === 'user' ? 'ipa-user' : 'ipa-ai'}`}>
      <div className="ipa-header">
        <span className="ipa-icon">🔤</span>
        <span className="ipa-label">IPA Transcription:</span>
      </div>
      <div className="ipa-text">{ipaData.ipa}</div>
      
      {/* Collapsible word-by-word view */}
      {ipaData.words && ipaData.words.length > 0 && (
        <details className="ipa-details">
          <summary className="ipa-toggle">View word-by-word IPA</summary>
          <div className="ipa-words-grid">
            {ipaData.words.map((wordData, idx) => (
              <div key={idx} className="ipa-word-card">
                <div className="ipa-word-text">{wordData.word}</div>
                <div className="ipa-word-ipa">{wordData.ipa}</div>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}, []);
```

### Message Display Integration

```jsx
<MessageBubble 
  msg={msg} 
  onSpeak={speakText}
  renderPronunciation={renderPronunciation}
  renderScoreCard={renderScoreCard}
  renderIPA={renderIPA} // ← NEW: IPA renderer
/>
```

In `MessageBubble` component:
```jsx
{/* IPA displays after message text */}
{msg.user_ipa && msg.role === 'user' && renderIPA(msg.user_ipa, 'user')}
{msg.ai_ipa && msg.role === 'ai' && renderIPA(msg.ai_ipa, 'ai')}
```

---

## 📚 IPA Symbols Reference

### Common IPA Symbols Used

**Vowels:**
- `æ` - cat, bad (/kæt/, /bæd/)
- `ɑ` - father, hot (/ˈfɑːðər/, /hɑt/)
- `ɔ` - caught, thought (/kɔːt/, /θɔːt/)
- `ɪ` - kit, hit (/kɪt/, /hɪt/)
- `i` - fleece, see (/fliːs/, /siː/)
- `ʊ` - foot, good (/fʊt/, /ɡʊd/)
- `u` - goose, soon (/ɡuːs/, /suːn/)
- `ʌ` - strut, cup (/strʌt/, /kʌp/)
- `ə` - about, sofa (/əˈbaʊt/, /ˈsoʊfə/)
- `ɜ` - nurse, bird (/nɜrs/, /bɜrd/)

**Diphthongs:**
- `eɪ` - face, day (/feɪs/, /deɪ/)
- `aɪ` - price, my (/praɪs/, /maɪ/)
- `ɔɪ` - choice, boy (/tʃɔɪs/, /bɔɪ/)
- `aʊ` - mouth, now (/maʊθ/, /naʊ/)
- `oʊ` - goat, go (/ɡoʊt/, /ɡoʊ/)

**Consonants:**
- `θ` - think, path (/θɪŋk/, /pæθ/)
- `ð` - this, father (/ðɪs/, /ˈfɑːðər/)
- `ʃ` - ship, wish (/ʃɪp/, /wɪʃ/)
- `ʒ` - measure, vision (/ˈmeʒər/, /ˈvɪʒən/)
- `tʃ` - church, catch (/tʃɜrtʃ/, /kætʃ/)
- `dʒ` - judge, age (/dʒʌdʒ/, /eɪdʒ/)
- `ŋ` - thing, sing (/θɪŋ/, /sɪŋ/)

**Stress markers:**
- `ˈ` - primary stress (before syllable): `ˈhæpi` (happy)
- `ˌ` - secondary stress: `ˌæftərˈnuːn` (afternoon)

**Length marker:**
- `ː` - long vowel: `siː` (see), `fɑːðər` (father)

---

## 🎓 Educational Benefits

### 1. **Visual Learning**
Students see both:
- English text: "hello"
- IPA equivalent: "həˈloʊ"

### 2. **Pronunciation Guide**
- Learn correct stress patterns (ˈ marker)
- Understand vowel length (ː marker)
- Identify difficult sounds (θ, ð, ŋ, etc.)

### 3. **Self-correction**
Compare your pronunciation with IPA:
```
You said: "think" (but might say /tɪŋk/)
IPA shows: "θɪŋk" (should start with θ, not t)
```

### 4. **Word-by-word Analysis**
Click to expand and study each word separately:
- Helps with multi-syllable words
- Shows stress placement clearly
- Allows focused practice

---

## 🧪 Testing

### Test Flow:
1. Start app (backend + frontend)
2. Record voice: "Hello, can you help me?"
3. Wait for response
4. **Check User Message:**
   - Purple IPA box appears below your text
   - Shows full sentence IPA
   - Click "View word-by-word" - grid of words appears
5. **Check AI Message:**
   - Light purple IPA box appears below AI reply
   - Shows AI text IPA transcription

### Debug Console:
```javascript
🔤 User IPA: {
  text: "Hello can you help me",
  ipa: "həˈloʊ kæn juː help miː",
  words: [...]
}

🔤 AI IPA: {
  text: "Of course I'd be happy to help",
  ipa: "ʌv kɔːrs aɪd biː ˈhæpi tuː help",
  words: [...]
}
```

---

## 🔄 Future Enhancements

### Planned Features:
1. **Audio Playback per Word**
   - Click IPA word to hear pronunciation
   - Slow-motion playback option

2. **Compare Mode**
   - Visual comparison of user IPA vs expected IPA
   - Highlight differences in red

3. **IPA Quiz Mode**
   - Show IPA, ask user to spell word
   - Educational game for learning IPA

4. **Expanded Dictionary**
   - Add more words (currently ~200)
   - Use external API for complete coverage
   - Support for British vs American IPA

5. **Custom Phonetic Exercises**
   - Practice specific sounds (θ, ð, etc.)
   - Minimal pairs training (think/sink, etc.)

---

## 📂 File Locations

**Backend:**
- IPA Service: `backend-english-ai/src/ipa.service.ts`
- Module: `backend-english-ai/src/app.module.ts` (registered)
- Integration: `backend-english-ai/src/app.service.ts` (lines 7, 25, 248-256)

**Frontend:**
- Render function: `frontend-english/src/App.jsx` (lines 94-127)
- Component: `frontend-english/src/App.jsx` (MessageBubble lines 40-41)
- CSS: `frontend-english/src/App.css` (lines 836-947)

---

## ✅ Checklist

### Backend:
- [x] IPA service created with 200+ word dictionary
- [x] Registered in app.module.ts
- [x] Integrated in app.service.ts
- [x] Returns user_ipa and ai_ipa in response
- [x] Word-by-word breakdown included

### Frontend:
- [x] renderIPA function created
- [x] MessageBubble receives renderIPA prop
- [x] IPA displays for both user and AI messages
- [x] Collapsible word-by-word view
- [x] CSS styling with purple theme
- [x] Hover effects and animations

### Testing:
- [ ] Backend build successful
- [ ] Frontend displays IPA correctly
- [ ] Word-by-word expansion works
- [ ] User vs AI colors different
- [ ] Responsive on mobile

---

**Build & Run:**
```bash
# Backend
cd backend-english-ai
npm run build
npm run start:prod

# Frontend
cd frontend-english
npm run dev
```

Open http://localhost:5173 and test! 🚀
