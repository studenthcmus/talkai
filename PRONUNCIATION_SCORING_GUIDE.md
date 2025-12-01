# 🎯 Hướng dẫn Hiển thị Pronunciation Scoring

## 📊 Vị trí Hiển thị Điểm Phát Âm

Sau khi bạn nói xong (gửi voice), **Pronunciation Score Card** sẽ xuất hiện **ngay dưới tin nhắn của bạn**:

```
┌─────────────────────────────────────┐
│ [YOUR VOICE MESSAGE TEXT]           │  ← Tin nhắn voice được chuyển đổi thành text
└─────────────────────────────────────┘
┌──────────────────────────────────────┐  ← SCORE CARD (Nổi bật, xanh lá)
│ 📊 Pronunciation Score    🎯 85/100  │
│                                      │
│ 🎯 Accuracy      [████████░░] 85%   │
│ 🎵 Fluency       [████████░░] 82%   │
│ ✅ Completeness  [██████████] 100%  │
│                                      │
│ ⚠️ Words to improve (2)              │
│  • better     Score: 72% - Mispronunciation
│  • practice   Score: 65% - Omitted
└──────────────────────────────────────┘
```

## 🎯 Thành Phần Score Card

### 1. **Header** 📊
- Hiển thị tiêu đề "Pronunciation Score"
- Badge xanh hiển thị **Điểm tổng hợp (0-100)**

### 2. **Ba Chỉ Số Chính** 📈
- **🎯 Accuracy (Độ chính xác)**: Bao nhiêu % phát âm đúng
  - **Xanh** 🟢: >= 80%
  - **Vàng** 🟡: 60-80%
  - **Đỏ** 🔴: < 60%

- **🎵 Fluency (Sự trôi chảy)**: Bao nhiêu % phát âm mượt mà
  - Đánh giá tốc độ và khúc nhạc (prosody)

- **✅ Completeness (Hoàn chỉnh)**: Bao nhiêu % phát âm đủ âm tiết
  - Có phát âm hết tất cả âm không

### 3. **Từ Cần Cải Thiện** ⚠️
- Chỉ hiển thị nếu có lỗi (Accuracy < 80%)
- Mỗi từ lỗi hiển thị:
  - **Từ**: từ đã phát âm sai
  - **Score**: Điểm độ chính xác (0-100)
  - **Error Type**: Loại lỗi (Mispronunciation, Omitted, Extra, Insertions, Hesitations, Prolongations, etc.)

## 🎨 CSS Styling

Score card được trang trí với:
- ✅ **Gradient xanh lá cây** (background)
- ✅ **Border xanh đậm** 2px
- ✅ **Animation slide-in** khi xuất hiện
- ✅ **Shadow hiệu ứng** nổi bật
- ✅ **Progress bars** hiển thị % trực quan

## 📝 Dữ Liệu Backend

**Response từ `/api/chat`** chứa:

```json
{
  "transcription": "I want to practice english",
  "reply": "Great! Let's practice together...",
  "correction": "Thêm 'practicing' thay vì 'practice'",
  "pronunciation_detail": {
    "score": 85,
    "fluency": 82,
    "completeness": 100,
    "words": [
      {
        "Word": "practice",
        "AccuracyScore": 72,
        "ErrorType": "Mispronunciation"
      },
      {
        "Word": "english",
        "AccuracyScore": 65,
        "ErrorType": "Omitted"
      }
    ]
  }
}
```

## 🔧 Cách Chế Độ Debug

### Kiểm tra Console
1. Mở **DevTools** (F12)
2. Vào tab **Console**
3. Gửi voice message
4. Kiểm tra response data:
```javascript
console.log("Pronunciation Detail:", response.data.pronunciation_detail);
```

### File Chính
- **Frontend**: `src/App.jsx` - `renderScoreCard` function (lines 95-150)
- **Backend**: `src/app.service.ts` - Azure pronunciation assessment
- **CSS**: `src/App.css` - `.pronunciation-score` class (lines 485+)

## ✅ Checklist Để Xem Scores

- [ ] Backend chạy trên port **3000**
- [ ] Frontend chạy trên port **5173**
- [ ] Microphone được cấp quyền truy cập
- [ ] Gửi voice message (nhấn nút mic, nói, nhả)
- [ ] Chờ "Xử lý..." xong
- [ ] Xem **Score Card xanh** xuất hiện dưới tin nhắn của bạn ✅

## 🎤 Dòng Chảy Hoàn Chỉnh

```
1. Nhấn 🎙️ (Record)
2. Nói tiếng Anh
3. Nhấn ⏹️ (Stop)
4. ⏳ Gửi và xử lý
5. 📊 Score Card xuất hiện!
6. 📝 Tin nhắn AI trả lời
```

---

**Lưu ý**: Điểm phát âm dựa trên **Azure Speech Services** - cần internet + microphone có chất lượng tốt.
