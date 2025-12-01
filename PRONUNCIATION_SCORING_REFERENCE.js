/**
 * 🎯 PRONUNCIATION SCORING INTEGRATION GUIDE
 * 
 * Giải thích cách hoạt động của Pronunciation Score Display
 */

// ============================================
// 1️⃣ RenderScoreCard Function (App.jsx)
// ============================================
/*
const renderScoreCard = useCallback((detail) => {
  if (!detail) return null;

  // Extract scores
  const accuracy = Math.round(detail.score || 0);
  const fluency = Math.round(detail.fluency || 0);
  const completeness = Math.round(detail.completeness || 0);
  const errorWords = detail.words 
    ? detail.words.filter(w => w.AccuracyScore < 80) 
    : [];

  return (
    <div className="pronunciation-score">
      // Header with badge
      <div className="score-header">
        <span>📊 Pronunciation Score</span>
        <div className="score-badge">
          🎯 {accuracy}/100
        </div>
      </div>

      // Three main metrics with progress bars
      <div className="score-row">
        <span className="score-label">🎯 Accuracy</span>
        <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
          <div className="score-bar">
            <div className="score-fill" style={{width: `${accuracy}%`}}></div>
          </div>
          <span className="score-value" 
            style={{
              color: accuracy < 60 ? '#dc2626' : accuracy < 80 ? '#ea8d24' : '#10b981'
            }}>
            {accuracy}%
          </span>
        </div>
      </div>

      // Fluency metric
      <div className="score-row">
        <span className="score-label">🎵 Fluency</span>
        <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
          <div className="score-bar">
            <div className="score-fill" style={{width: `${fluency}%`}}></div>
          </div>
          <span className="score-value" 
            style={{
              color: fluency < 60 ? '#dc2626' : fluency < 80 ? '#ea8d24' : '#10b981'
            }}>
            {fluency}%
          </span>
        </div>
      </div>

      // Completeness metric
      <div className="score-row">
        <span className="score-label">✅ Completeness</span>
        <div style={{display: 'flex', alignItems: 'center', gap: '10px'}}>
          <div className="score-bar">
            <div className="score-fill" style={{width: `${completeness}%`}}></div>
          </div>
          <span className="score-value" 
            style={{
              color: completeness < 60 ? '#dc2626' : completeness < 80 ? '#ea8d24' : '#10b981'
            }}>
            {completeness}%
          </span>
        </div>
      </div>

      // Error words section (only if there are errors)
      {errorWords.length > 0 && (
        <div className="word-errors">
          <div className="error-title">
            ⚠️ Words to improve ({errorWords.length})
          </div>
          {errorWords.map((word, idx) => (
            <div key={idx} className="word-item">
              <span className="word-text">{word.Word}</span>
              <span className="word-error">
                Score: {Math.round(word.AccuracyScore)}% - {word.ErrorType}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}, []);
*/

// ============================================
// 2️⃣ DATA FLOW: Backend -> Frontend
// ============================================
/*
BACKEND (app.service.ts):
  └─ POST /api/chat (receive audio)
      └─ Transcribe with Gemini
      └─ Call Azure Speech Assessment
      └─ Get pronunciation_detail:
          {
            score: 85,                  // Overall accuracy (0-100)
            fluency: 82,                // Prosody + speed (0-100)
            completeness: 100,          // All phonemes present (0-100)
            words: [
              {
                Word: "hello",
                AccuracyScore: 95,      // Per-word accuracy
                ErrorType: "None"       // Mispronunciation, Omitted, etc.
              },
              ...
            ]
          }

FRONTEND (App.jsx):
  ├─ sendAudioToServer()
  │  └─ POST /api/chat with FormData
  │     └─ Get response.data.pronunciation_detail
  │        └─ Store in message: pronunciation_detail
  │
  ├─ renderScoreCard(detail)
  │  └─ Extract accuracy, fluency, completeness
  │  └─ Filter errorWords (AccuracyScore < 80)
  │  └─ Render JSX with styling
  │
  └─ MessageBubble displays:
     ├─ User message text (with pronunciation highlights)
     └─ renderScoreCard output (if pronunciation_detail exists)
*/

// ============================================
// 3️⃣ CSS CLASSES
// ============================================
/*
.pronunciation-score {
  // Container with green gradient background
  background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
  border: 2px solid #10b981;
  border-radius: 12px;
  padding: 14px;
  margin-top: 14px;
  animation: scoreCardSlide 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.25);
}

.score-header {
  // Title + badge row
  display: flex;
  justify-content: space-between;
  font-weight: 700;
  color: #047857;
  padding-bottom: 8px;
  border-bottom: 2px solid rgba(16, 185, 129, 0.3);
}

.score-badge {
  // Green badge with score (e.g., "🎯 85/100")
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  padding: 6px 14px;
  border-radius: 20px;
  font-weight: 700;
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

.score-row {
  // Single metric row (Accuracy, Fluency, Completeness)
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid rgba(16, 185, 129, 0.2);
  font-size: 0.9rem;
  color: #047857;
}

.score-bar {
  // Progress bar background
  width: 120px;
  height: 6px;
  background: rgba(16, 185, 129, 0.2);
  border-radius: 3px;
  overflow: hidden;
}

.score-fill {
  // Progress bar foreground (animated width)
  height: 100%;
  background: linear-gradient(90deg, #10b981 0%, #06b6d4 100%);
  transition: width 0.5s ease-out;
  box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
}

.word-errors {
  // Section for error words (red theme)
  background: linear-gradient(135deg, #fef2f2 0%, #fef8f8 100%);
  border: 2px solid #fecaca;
  border-radius: 10px;
  padding: 12px;
  margin-top: 12px;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.15);
}

.error-title {
  // "⚠️ Words to improve (2)"
  font-weight: 700;
  color: #dc2626;
  font-size: 0.95rem;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.word-item {
  // Individual error word row
  background: white;
  padding: 8px 12px;
  border-radius: 8px;
  margin-bottom: 6px;
  border-left: 3px solid #ef4444;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.word-error {
  // Score and error type badge (e.g., "72% - Mispronunciation")
  color: #dc2626;
  font-size: 0.8rem;
  background: #fee2e2;
  padding: 2px 8px;
  border-radius: 4px;
}
*/

// ============================================
// 4️⃣ COLOR CODING SYSTEM
// ============================================
/*
Điểm phát âm được color-coded tự động:

XANH (Tốt) 🟢
  accuracy >= 80%
  fluency >= 80%
  completeness >= 80%
  Color: #10b981

VÀNG (Trung bình) 🟡
  60% <= accuracy < 80%
  60% <= fluency < 80%
  Color: #ea8d24

ĐỎ (Yếu) 🔴
  accuracy < 60%
  fluency < 60%
  Color: #dc2626
*/

// ============================================
// 5️⃣ ERROR TYPES (từ Azure)
// ============================================
/*
ErrorType giải thích loại lỗi phát âm:

- "None" : Phát âm chính xác ✅
- "Mispronunciation" : Phát âm sai
- "Omitted" : Bỏ qua âm tiết
- "Extra" : Thêm âm tiết thừa
- "Insertions" : Chèn âm thanh không cần
- "Hesitations" : Ngập ngừng, dừng lại
- "Prolongations" : Kéo dài âm tiết
- "Other" : Lỗi khác
*/

// ============================================
// 6️⃣ INTEGRATION CHECKLIST
// ============================================
/*
✅ renderScoreCard function defined (App.jsx lines 95-150)
✅ renderScoreCard passed to MessageBubble (App.jsx line 293)
✅ MessageBubble displays score card when pronunciation_detail exists
✅ CSS styles (.pronunciation-score, .score-badge, etc.) defined
✅ Backend sends pronunciation_detail in response
✅ Frontend receives and parses pronunciation data
✅ Color coding system implemented (green/yellow/red)
✅ Error words filtered and displayed
✅ Animation for score card entrance
✅ Responsive layout for all screen sizes
*/

// ============================================
// 7️⃣ TESTING
// ============================================
/*
MANUAL TEST:
1. Start backend: npm run start:prod (port 3000)
2. Start frontend: npm run dev (port 5173)
3. Open browser: http://localhost:5173
4. Allow microphone access
5. Speak into microphone
6. Wait for processing
7. ✅ Should see green Score Card with metrics below your message

DEBUG:
- Check browser console (F12) for errors
- Verify response.data.pronunciation_detail is not null
- Check if renderScoreCard is called
- Verify Azure Speech Services credentials are valid

TROUBLESHOOTING:
If score card doesn't appear:
- Check backend logs for Azure API errors
- Verify VITE_API_URL in .env
- Check if pronunciation_detail is null
- Try with clearer audio
*/

// ============================================
// 8️⃣ SAMPLE DATA
// ============================================
const samplePronunciationDetail = {
  "score": 85,
  "fluency": 82,
  "completeness": 100,
  "words": [
    {
      "Word": "hello",
      "AccuracyScore": 95,
      "ErrorType": "None"
    },
    {
      "Word": "world",
      "AccuracyScore": 72,
      "ErrorType": "Mispronunciation"
    },
    {
      "Word": "friend",
      "AccuracyScore": 65,
      "ErrorType": "Omitted"
    }
  ]
};

// Expected UI output:
/*
┌──────────────────────────────────────┐
│ 📊 Pronunciation Score    🎯 85/100  │
│                                      │
│ 🎯 Accuracy      [████████░░] 85%   │
│ 🎵 Fluency       [████████░░] 82%   │
│ ✅ Completeness  [██████████] 100%  │
│                                      │
│ ⚠️ Words to improve (2)              │
│  • world   Score: 72% - Mispronunciation
│  • friend  Score: 65% - Omitted
└──────────────────────────────────────┘
*/

export { samplePronunciationDetail };
