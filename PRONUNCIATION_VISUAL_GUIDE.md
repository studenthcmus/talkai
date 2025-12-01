# 📊 VISUAL PRONUNCIATION SCORING GUIDE

## 🎯 Giao Diện Score Card (Đã Hiển Thị)

### Vị Trí Trong App

```
┌─────────────────────────────────────────────────────────────┐
│  ENGLISH COACH AI  🤖                                       │ <- Header
│  ● Online                                                    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  [🤖] AI: "Hello! I'm your coach. Press mic to practice!" │
│                                                             │
│                      [USER SPEAKING]                        │
│                    📊 Pronunciation Score    🎯 85/100      │
│  [👤] 🎯 Accuracy      [████████░░] 85%                   │
│  "I want to practice  🎵 Fluency       [████████░░] 82%   │
│   english"           ✅ Completeness  [██████████] 100%  │
│                                                             │
│                     ⚠️ Words to improve (2)                 │
│                     • practice Score: 72% - Mispronunciation│
│                     • english Score: 65% - Omitted          │
│                                                             │
│  [🤖] AI: "Great! Let's practice together..."             │
│                                                             │
│                   [⏳ Processing...]                         │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────┤ <- Input Area
│  │ 🎙️ Press microphone to speak                           │
│  │ 🎤 (recording button)                                   │
│  └─────────────────────────────────────────────────────────┤
└─────────────────────────────────────────────────────────────┘
```

## 🎨 Score Card Design Details

### Layout Structure
```
╔════════════════════════════════════════╗
║ 📊 Pronunciation Score    🎯 85/100    ║  <- Header (Bold, Green)
╠════════════════════════════════════════╣
║                                        ║
║ 🎯 Accuracy    [████████░░] 85%       ║  <- Metric 1 with bar
║                                        ║
║ 🎵 Fluency     [████████░░] 82%       ║  <- Metric 2 with bar
║                                        ║
║ ✅ Completeness [██████████] 100%     ║  <- Metric 3 with bar
║                                        ║
║ ⚠️ Words to improve (2)                ║  <- Error section header
║ ┌────────────────────────────────────┐ ║
║ │ practice    72% - Mispronunciation │ ║  <- Error word 1
║ │ english     65% - Omitted          │ ║  <- Error word 2
║ └────────────────────────────────────┘ ║
║                                        ║
╚════════════════════════════════════════╝
```

## 🎨 Color System

### Background & Border
- **Background**: Gradient từ `#f0fdf4` (xanh nhạt) → `#ecfdf5` (xanh mint)
- **Border**: `2px solid #10b981` (xanh đậm)
- **Shadow**: `0 6px 20px rgba(16, 185, 129, 0.25)` (glow effect)

### Score Display Colors
```
📊 ACCURACY BADGE (Top Right):
   Background: Gradient #10b981 → #059669
   Text: White
   Font Size: 0.9rem, Bold
   Example: "🎯 85/100"

⚡ SCORE VALUE COLOR CODING:
   Green 🟢  (Excellent):  >= 80%  → #10b981
   Yellow 🟡 (Good):       60-79%  → #ea8d24
   Red 🔴    (Needs Work): < 60%   → #dc2626
```

### Progress Bars
```
[████████░░] ← Full bar
  ↑                ↑
Green filled      Gray remaining

Bar Height: 6px
Bar Length: 120px
Animation: Smooth fill from 0 → 100% over 0.5s
Glow: Inner shadow effect with green glow
```

### Error Words Section
```
┌─────────────────────────────────┐
│ ⚠️ Words to improve (2)          │ <- Red text, bold
│ ┌────────────────────────────────┐ 
│ │ practice    72% - Mispronunciation
│ │ english     65% - Omitted
│ └────────────────────────────────┘
│ • Red left border (3px) on each word
│ • Light red background (#fee2e2)
│ • Hover effect: slightly darker
└─────────────────────────────────┘

Error Type Badge Colors:
- Red (#dc2626) text
- Light red (#fee2e2) background
- Font size: 0.8rem
```

## 📱 Responsive Design

### Desktop (1920x1080+)
```
┌─────────────────────────────────────┐
│ Message              Score Card      │ (Side by side if space)
│                                      │
│ Text...              🎯 Score Badge │
│                      Metrics...      │
│                      Errors...       │
└─────────────────────────────────────┘
```

### Tablet/Mobile (768px+)
```
┌──────────────────────┐
│ Message              │
├──────────────────────┤
│ Score Card (full)    │
│ 🎯 Badge             │
│ Metrics              │
│ Errors               │
└──────────────────────┘
```

## ⏱️ Animation Effects

### Score Card Entry
```
Initial State:
  Opacity: 0%
  Position: translateY(-10px)
  Scale: 0.95

Animation: scoreCardSlide 0.4s
  Timing: cubic-bezier(0.34, 1.56, 0.64, 1)
  
Final State:
  Opacity: 100%
  Position: translateY(0)
  Scale: 1
```

### Progress Bar Fill
```
Width Animation:
  Duration: 0.5s
  Timing: ease-out
  Direction: 0% → Final %
  
Example:
  0%:      [░░░░░░░░░░]
  25%:     [██░░░░░░░░]
  50%:     [██████░░░░]
  75%:     [███████░░░]
  100%:    [██████████]
```

## 📊 Metric Explanations

### 1. 🎯 Accuracy (Độ Chính Xác)
**Định nghĩa**: % phát âm chính xác so với ngôn ngữ chuẩn
**Cách tính**: Số phoneme đúng / Tổng phoneme
**Ví dụ**:
```
Phát âm: "heLLo"
Chuẩn:   "hEllo"
Score: 4/5 = 80% ✓
```

### 2. 🎵 Fluency (Sự Trôi Chảy)
**Định nghĩa**: Đánh giá tốc độ nói, nhịp độ, prosody
**Cách tính**: Dựa trên pattern nói, pause, intonation
**Ví dụ**:
```
Tốc độ nhanh quá:      30%
Tốc độ bình thường:    85% ✓
Tốc độ quá chậm:       50%
Ngập ngừng nhiều:      40%
```

### 3. ✅ Completeness (Hoàn Chỉnh)
**Định nghĩa**: % phát âm hết tất cả âm tiết
**Cách tính**: Số âm tiết phát âm / Tổng âm tiết
**Ví dụ**:
```
Cần phát: "in-ter-est-ing" (4 syllables)
Phát:     "in-ter-es-ing"  (4 syllables) = 100% ✓
Phát:     "in-ter-ing"     (3 syllables) = 75%
```

## 🐛 Debug Tips

### DevTools Console
```javascript
// Xem dữ liệu pronunciation
console.log("Pronunciation Detail:", response.data.pronunciation_detail);

// Output sample:
{
  score: 85,
  fluency: 82,
  completeness: 100,
  words: [
    { Word: "hello", AccuracyScore: 95, ErrorType: "None" },
    { Word: "world", AccuracyScore: 72, ErrorType: "Mispronunciation" }
  ]
}
```

### Check Elements
```
F12 → Elements → Find ".pronunciation-score"
     → Should see green background and border
     → Check padding, border, animation
```

### Network Tab
```
1. Open DevTools → Network
2. Send voice message
3. Look for POST /api/chat
4. Check Response tab
5. Verify pronunciation_detail exists
6. Check score, fluency, completeness values
```

## ✅ Verification Checklist

**Before Testing:**
- [ ] Backend running on port 3000
- [ ] Frontend running on port 5173
- [ ] Azure Speech Services credentials valid
- [ ] Microphone permissions granted

**During Testing:**
- [ ] Click record button (turns red, shows pulse)
- [ ] Speak clearly in English
- [ ] Click stop (waves animation stops)
- [ ] Wait for "Processing..." message
- [ ] Score Card appears below your message ✅
  - [ ] Green background visible
  - [ ] Title and badge show
  - [ ] Three metrics with progress bars
  - [ ] If errors exist: Error section shows

**Expected Behavior:**
```
BEFORE speaking:
  [🤖] "Hello! I'm your coach. Press mic to practice!"
  [🎤] "Tap microphone to speak"

WHILE recording:
  [≋ ≋ ≋ ≋ ≋] (Sound wave animation)

AFTER sending:
  [👤] "Your transcribed text..."
  🎯 85/100 Score Card appears
  [🤖] "Great! Your response..."
```

---

**File locations:**
- Score rendering: `frontend-english/src/App.jsx` (lines 95-150)
- CSS styling: `frontend-english/src/App.css` (lines 485+)
- Backend integration: `backend-english-ai/src/app.service.ts`
