# 🎯 Hướng dẫn sử dụng Shadowing với dữ liệu mẫu

## 🚀 Cách 1: Seed dữ liệu mẫu nhanh (có audio placeholder)

### Bước 1: Seed exercises
```bash
curl -X POST http://localhost:3000/shadowing/seed
```

Hoặc dùng Postman/Thunder Client với:
- Method: POST
- URL: `http://localhost:3000/shadowing/seed`

**Kết quả:** Tạo 15 bài tập mẫu với:
- ✅ 5 bài Beginner
- ✅ 7 bài Intermediate  
- ✅ 3 bài Advanced
- ⚠️ Audio URLs là placeholder (cần generate thật)

### Bước 2: Generate audio thật bằng Azure TTS

Sau khi seed xong, bạn sẽ có danh sách exercises với ID. Generate audio cho từng bài:

```bash
# Lấy danh sách exercises để có ID
curl http://localhost:3000/shadowing/exercises

# Generate audio cho exercise cụ thể (thay EXERCISE_ID)
curl -X POST http://localhost:3000/shadowing/exercises/EXERCISE_ID/generate-audio
```

**Ví dụ:**
```bash
curl -X POST http://localhost:3000/shadowing/exercises/675c123abc456def789/generate-audio
```

Audio sẽ được tạo tự động từ transcript bằng Azure Text-to-Speech!

---

## 🎤 Cách 2: Tạo bài tập mới với audio custom

### Tạo exercise mới:
```bash
curl -X POST http://localhost:3000/shadowing/exercises \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Your Custom Title",
    "description": "Your description",
    "level": "beginner",
    "transcript": "This is the text students will repeat",
    "audioUrl": "http://localhost:3000/uploads/shadowing/your-audio.wav",
    "duration": 10,
    "tags": ["custom", "practice"]
  }'
```

### Sau đó generate audio:
```bash
curl -X POST http://localhost:3000/shadowing/exercises/NEW_EXERCISE_ID/generate-audio
```

---

## 🔊 Nguồn audio khác (nếu không muốn dùng Azure TTS)

### 1. Upload audio có sẵn
Đặt file audio vào `backend-english-ai/uploads/shadowing/`

Ví dụ:
```
uploads/
  shadowing/
    intro-beginner.wav
    food-ordering.wav
    interview.wav
```

Khi tạo exercise, dùng URL:
```json
{
  "audioUrl": "http://localhost:3000/uploads/shadowing/intro-beginner.wav"
}
```

### 2. Dùng audio từ web (CDN)
```json
{
  "audioUrl": "https://example.com/audio/lesson1.mp3"
}
```

### 3. Text-to-Speech miễn phí khác

**Google Translate TTS:**
```
https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=Hello+World
```

**VoiceRSS (cần API key miễn phí):**
```
http://api.voicerss.org/?key=YOUR_KEY&hl=en-us&src=Hello+World
```

---

## 📝 15 bài mẫu đã có sẵn sau khi seed:

### Beginner (5 bài):
1. **Introduce Yourself** - Giới thiệu bản thân
2. **Daily Routine** - Thói quen hàng ngày
3. **Ordering Food** - Gọi món ăn
4. **Weather Small Talk** - Nói chuyện về thời tiết
5. **Shopping** - Mua sắm

### Intermediate (7 bài):
6. **Asking Directions** - Hỏi đường
7. **Job Interview** - Phỏng vấn xin việc
8. **Making Phone Call** - Gọi điện thoại
9. **Hotel Check-in** - Làm thủ tục khách sạn
10. **Complaint Handling** - Xử lý khiếu nại
11. **Medical Appointment** - Khám bệnh
12. **Giving Opinions** - Đưa ra ý kiến

### Advanced (3 bài):
13. **Business Presentation** - Thuyết trình kinh doanh
14. **Academic Discussion** - Thảo luận học thuật
15. **Negotiation Skills** - Kỹ năng đàm phán

---

## ⚡ Quick Start Commands

```bash
# 1. Seed data
curl -X POST http://localhost:3000/shadowing/seed

# 2. Xem danh sách
curl http://localhost:3000/shadowing/exercises

# 3. Generate audio cho tất cả (chạy script)
# Tạo file scripts/generate-all-audio.js:

const axios = require('axios');

async function generateAll() {
  const { data } = await axios.get('http://localhost:3000/shadowing/exercises');
  
  for (const exercise of data) {
    try {
      await axios.post(`http://localhost:3000/shadowing/exercises/${exercise._id}/generate-audio`);
      console.log(`✅ Generated audio for: ${exercise.title}`);
    } catch (err) {
      console.error(`❌ Failed: ${exercise.title}`);
    }
  }
}

generateAll();
```

Chạy:
```bash
cd backend-english-ai
node scripts/generate-all-audio.js
```

---

## 🧹 Xóa tất cả để seed lại

```bash
curl -X POST http://localhost:3000/shadowing/clear
```

⚠️ **Cảnh báo:** Lệnh này xóa toàn bộ exercises và attempts!

---

## 🎯 Test flow hoàn chỉnh:

1. **Seed exercises:**
   ```bash
   curl -X POST http://localhost:3000/shadowing/seed
   ```

2. **Xem trên frontend:**
   - Login vào app
   - Click "Shadowing" trên navigation
   - Chọn 1 bài tập

3. **Thu âm và so sánh:**
   - Click "Play Original" (nghe audio mẫu)
   - Click "Start Recording" (thu âm)
   - Click "Submit & Compare" (xem kết quả)

4. **Xem điểm số:**
   - Overall Score (điểm tổng)
   - Accuracy (độ chính xác từ)
   - Fluency (độ trôi chảy)
   - Pronunciation (phát âm)
   - Word-by-word comparison (so sánh từng từ)

---

## 🔧 Troubleshooting

### Lỗi: "Audio file not found"
- Kiểm tra folder `uploads/shadowing/` đã tồn tại
- Chạy generate-audio cho exercise đó

### Lỗi: "Azure Speech key not found"
- Kiểm tra `.env` có `AZURE_SPEECH_KEY` và `AZURE_SPEECH_REGION`
- Nếu không có Azure, dùng audio URLs từ web

### Audio không play được:
- Kiểm tra CORS settings
- Kiểm tra static file serving đã enable
- Xem Console logs trong browser

---

## 📚 Next Steps

Sau khi test xong Shadowing, bạn có thể:

1. ✅ Thêm nhiều bài tập hơn
2. ✅ Tạo admin panel để CRUD exercises
3. ✅ Thêm categories/topics
4. ✅ Tracking progress (xem lịch sử attempts)
5. ✅ Leaderboard (bảng xếp hạng)
6. ✅ Tạo tính năng khác (Listening, Video Learning...)

Bạn muốn tôi tạo tính năng nào tiếp theo?
