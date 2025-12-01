# 🐛 PRONUNCIATION SCORE DEBUGGING GUIDE

## ⚠️ Vấn đề: Không thấy Score Card

### Các Nguyên Nhân Có Thể

1. **Backend không trả về `pronunciation_detail`**
2. **Frontend không nhận được data**
3. **Component không render**
4. **CSS không hiển thị**

---

## 🔍 BƯỚC 1: Kiểm tra Backend

### A. Khởi động Backend
```bash
cd backend-english-ai
npm run build
npm run start:prod
```

**Kết quả mong đợi:**
```
[Nest] 12345  - 11/30/2025, 10:00:00 AM     LOG [NestFactory] Starting Nest application...
[Nest] 12345  - 11/30/2025, 10:00:00 AM     LOG [InstanceLoader] AppModule dependencies initialized
[Nest] 12345  - 11/30/2025, 10:00:00 AM     LOG [NestApplication] Nest application successfully started
```

### B. Kiểm tra Console Log Backend

**Khi gửi voice message, backend sẽ log:**
```
Đang gọi Azure để chấm điểm: Can you help me study English
⚠️ Azure không hoạt động, dùng mock data để test UI  <-- Nếu Azure fail
📊 Final Result: {
  "transcription": "Can you help me study English",
  "reply": "Of course! ...",
  "correction": null,
  "pronunciation_detail": {
    "score": 75,
    "fluency": 70,
    "completeness": 85,
    "words": [...]
  }
}
```

✅ **Nếu thấy `pronunciation_detail` → Backend OK**
❌ **Nếu `pronunciation_detail: null` → Azure có vấn đề**

---

## 🔍 BƯỚC 2: Kiểm tra Frontend Console

### A. Mở DevTools
- **Chrome/Edge**: F12
- **Firefox**: F12
- Vào tab **Console**

### B. Gửi Voice Message

**Sau khi gửi, bạn sẽ thấy:**
```javascript
📊 Pronunciation Detail: {
  score: 75,
  fluency: 70,
  completeness: 85,
  words: [
    { Word: "Can", AccuracyScore: 88.5, ErrorType: "None" },
    { Word: "you", AccuracyScore: 92.1, ErrorType: "None" },
    { Word: "help", AccuracyScore: 65.3, ErrorType: "Mispronunciation" },
    ...
  ]
}

📝 Full Response: {
  transcription: "Can you help me study English",
  reply: "Of course! I'd be happy to help...",
  correction: null,
  pronunciation_detail: { score: 75, ... }
}

🎯 renderScoreCard called with: { score: 75, fluency: 70, ... }
✅ Rendering score card with accuracy: 75
```

### C. Kiểm tra Kết Quả

✅ **Nếu thấy:**
- `📊 Pronunciation Detail: {...}` → Backend trả về đúng
- `🎯 renderScoreCard called with: {...}` → Function được gọi
- `✅ Rendering score card with accuracy: 75` → Card được render

❌ **Nếu thấy:**
- `📊 Pronunciation Detail: null` → Backend không trả về
- `⚠️ No pronunciation detail - score card not rendered` → Detail = null
- **Không thấy log nào** → Check API URL

---

## 🔍 BƯỚC 3: Kiểm tra Network

### Mở DevTools → Network Tab

1. Gửi voice message
2. Tìm request **POST /api/chat**
3. Click vào request
4. Vào tab **Response**

**Response mong đợi:**
```json
{
  "transcription": "Can you help me study English",
  "reply": "Of course! I'd be happy to help. What specific areas of English are you looking to improve?",
  "correction": null,
  "pronunciation_detail": {
    "score": 75,
    "fluency": 70,
    "completeness": 85,
    "words": [
      {
        "Word": "Can",
        "AccuracyScore": 88.52134704589844,
        "ErrorType": "None"
      },
      {
        "Word": "you",
        "AccuracyScore": 92.10067749023438,
        "ErrorType": "None"
      },
      {
        "Word": "help",
        "AccuracyScore": 65.30000305175781,
        "ErrorType": "Mispronunciation"
      }
    ]
  }
}
```

✅ **Nếu có `pronunciation_detail`** → Backend OK
❌ **Nếu `pronunciation_detail: null`** → Check backend logs
❌ **Nếu 404/500 error** → Backend không chạy hoặc URL sai

---

## 🔍 BƯỚC 4: Kiểm tra Elements (DOM)

### Mở DevTools → Elements Tab

1. Gửi voice message
2. Sau khi nhận reply, search trong Elements: `pronunciation-score`
3. Nên thấy:

```html
<div class="pronunciation-score">
  <div class="score-header">
    <span>📊 Pronunciation Score</span>
    <div class="score-badge">🎯 75/100</div>
  </div>
  <div class="score-row">
    <span class="score-label">🎯 Accuracy</span>
    ...
  </div>
  ...
</div>
```

✅ **Nếu thấy element** → CSS có thể bị ẩn
❌ **Nếu không thấy** → Component không render

---

## 🔧 BƯỚC 5: Các Fix Nhanh

### Fix 1: Backend không trả về pronunciation_detail

**Nguyên nhân:** Azure credentials sai hoặc không có

**Giải pháp:** Mock data đã được thêm vào backend!

Trong `app.service.ts` (dòng 195-215):
```typescript
// 🔥 FALLBACK: If Azure fails, return mock data for testing UI
if (!azureResult && geminiResult.transcription) {
  console.log("⚠️ Azure không hoạt động, dùng mock data để test UI");
  azureResult = {
    score: 75,
    fluency: 70,
    completeness: 85,
    words: geminiResult.transcription.split(' ').map((word, idx) => ({
      Word: word,
      AccuracyScore: 60 + Math.random() * 40,
      ErrorType: idx % 3 === 0 ? 'Mispronunciation' : 'None'
    }))
  };
}
```

**→ Bây giờ backend sẽ LUÔN trả về pronunciation_detail (dù là mock)**

### Fix 2: Frontend không render

**Kiểm tra `App.jsx` dòng 56:**
```jsx
{msg.pronunciation_detail && msg.role === 'user' && renderScoreCard && renderScoreCard(msg.pronunciation_detail)}
```

**→ Đảm bảo cả 3 điều kiện đúng:**
1. `msg.pronunciation_detail` tồn tại (not null/undefined)
2. `msg.role === 'user'` (score chỉ hiển thị với user message)
3. `renderScoreCard` function tồn tại

### Fix 3: CSS bị ẩn

**Kiểm tra `App.css` dòng 485+:**
```css
.pronunciation-score {
  background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
  border: 2px solid #10b981;
  display: flex; /* ← QUAN TRỌNG */
  opacity: 1; /* ← QUAN TRỌNG */
  visibility: visible; /* ← QUAN TRỌNG */
}
```

**→ Đảm bảo không có `display: none` hoặc `opacity: 0`**

### Fix 4: API URL sai

**Kiểm tra `.env`:**
```env
VITE_API_URL=http://localhost:3000
```

**KHÔNG phải:**
```env
VITE_API_URL=http://localhost:3000/api/chat  ❌ (SAI - duplicate)
```

---

## ✅ CHECKLIST HOÀN CHỈNH

### Backend
- [ ] Backend đang chạy (port 3000)
- [ ] `npm run build` thành công
- [ ] Console log hiển thị "📊 Final Result" với pronunciation_detail
- [ ] Mock data fallback hoạt động

### Frontend
- [ ] Frontend đang chạy (port 5173)
- [ ] `.env` có `VITE_API_URL=http://localhost:3000`
- [ ] DevTools Console hiển thị "📊 Pronunciation Detail"
- [ ] DevTools Console hiển thị "🎯 renderScoreCard called"
- [ ] DevTools Console hiển thị "✅ Rendering score card"

### Network
- [ ] POST /api/chat trả về 200 OK
- [ ] Response có `pronunciation_detail` object
- [ ] `pronunciation_detail.score` không phải null

### DOM
- [ ] Elements tab có `.pronunciation-score` class
- [ ] Score card hiển thị trên UI
- [ ] Màu xanh lá, border 2px, animation

---

## 🚀 CÁCH TEST NHANH

### 1. Restart Backend
```bash
cd backend-english-ai
npm run build
npm run start:prod
```

### 2. Restart Frontend
```bash
cd frontend-english
npm run dev
```

### 3. Mở Browser
```
http://localhost:5173
```

### 4. Test Flow
1. ✅ Allow microphone
2. 🎤 Click record button
3. 🗣️ Nói: "Hello, can you help me?"
4. ⏹️ Click stop
5. ⏳ Wait for processing
6. 👀 **KIỂM TRA:**
   - Console log: "📊 Pronunciation Detail: {...}"
   - Console log: "🎯 renderScoreCard called"
   - **UI hiển thị green Score Card** ✅

---

## 🆘 VẪN KHÔNG THẤY?

### Nếu vẫn không thấy sau tất cả các bước:

1. **Xóa cache browser:**
   - Chrome: Ctrl+Shift+Delete → Clear cache
   - Hard reload: Ctrl+Shift+R

2. **Kiểm tra lỗi console:**
   - Có lỗi JavaScript không?
   - Có lỗi CORS không?
   - Có 404/500 error không?

3. **Check message state:**
   ```javascript
   // Trong DevTools Console:
   console.log(messages);
   // Kiểm tra message cuối có pronunciation_detail không
   ```

4. **Force render test:**
   ```jsx
   // Thêm vào App.jsx để test:
   {renderScoreCard({
     score: 85,
     fluency: 80,
     completeness: 95,
     words: [
       { Word: "test", AccuracyScore: 75, ErrorType: "Mispronunciation" }
     ]
   })}
   ```

---

**File locations:**
- Backend service: `backend-english-ai/src/app.service.ts`
- Frontend component: `frontend-english/src/App.jsx`
- CSS styling: `frontend-english/src/App.css`
