# 🚀 HƯỚNG DẪN DEPLOY DỰ ÁN TALKAI

## 📋 Yêu cầu trước khi deploy

- Tài khoản GitHub đã có code
- Tài khoản Render.com (miễn phí)
- Tài khoản Vercel.com (miễn phí)
- API Keys: Gemini AI, Azure Speech Service

---

## 🔧 BƯỚC 1: Deploy Backend lên Render

### 1.1. Tạo Web Service trên Render

1. Truy cập https://render.com và đăng nhập
2. Click **"New +"** → **"Web Service"**
3. Connect GitHub repository: `studenthcmus/talkai`
4. Cấu hình:
   - **Name**: `talkai-backend`
   - **Region**: Singapore (gần VN nhất)
   - **Branch**: `main`
   - **Root Directory**: `backend-english-ai`
   - **Runtime**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start:prod`
   - **Instance Type**: Free

### 1.2. Thêm Environment Variables

Trong phần **Environment**, thêm các biến:

```
PORT=3000
GEMINI_API_KEY=your_gemini_api_key_here
AZURE_SPEECH_KEY=your_azure_speech_key_here
AZURE_SPEECH_REGION=eastasia
```

### 1.3. Deploy

- Click **"Create Web Service"**
- Đợi 5-10 phút để Render build và deploy
- Copy URL backend (ví dụ: `https://talkai-backend.onrender.com`)

---

## 🎨 BƯỚC 2: Deploy Frontend lên Vercel

### 2.1. Cập nhật API URL

1. Mở file `frontend-english/.env.production`
2. Thay đổi:
   ```
   VITE_API_URL=https://talkai-backend.onrender.com
   ```

3. Commit và push:
   ```bash
   git add .
   git commit -m "Update production API URL"
   git push origin main
   ```

### 2.2. Deploy lên Vercel

1. Truy cập https://vercel.com và đăng nhập
2. Click **"Add New Project"**
3. Import GitHub repository: `studenthcmus/talkai`
4. Cấu hình:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend-english`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

5. Environment Variables:
   ```
   VITE_API_URL=https://talkai-backend.onrender.com
   ```

6. Click **"Deploy"**
7. Đợi 2-3 phút
8. Copy URL frontend (ví dụ: `https://talkai.vercel.app`)

---

## 🔐 BƯỚC 3: Cấu hình CORS

Backend cần cho phép frontend gọi API. Cập nhật `backend-english-ai/src/main.ts`:

```typescript
app.enableCors({
  origin: [
    'http://localhost:5173',
    'https://talkai.vercel.app', // Thay bằng domain Vercel của bạn
  ],
  credentials: true,
});
```

Commit và push để Render auto-deploy:
```bash
git add .
git commit -m "Add Vercel domain to CORS"
git push origin main
```

---

## ✅ BƯỚC 4: Kiểm tra

1. Truy cập URL Vercel của bạn
2. Test tính năng:
   - Record audio
   - Kiểm tra IPA transcription
   - Kiểm tra correction
   - Click để nghe phát âm

---

## 🔄 Auto Deploy

- **Render**: Tự động deploy khi push code vào branch `main` (folder `backend-english-ai`)
- **Vercel**: Tự động deploy khi push code vào branch `main` (folder `frontend-english`)

---

## 💰 Chi phí

- **Render Free Tier**: 
  - 750 giờ/tháng
  - App sleep sau 15 phút không dùng
  - Cold start: 30-60s khi wake up

- **Vercel Free Tier**:
  - Unlimited deployments
  - 100GB bandwidth/tháng
  - Không sleep

---

## 🐛 Troubleshooting

### Backend không chạy
- Kiểm tra logs trên Render Dashboard
- Verify environment variables
- Check build logs

### CORS Error
- Đảm bảo domain Vercel đã được thêm vào CORS config
- Re-deploy backend sau khi update CORS

### API không kết nối
- Kiểm tra VITE_API_URL trong Vercel environment variables
- Trigger re-deploy frontend nếu cần

---

## 📚 Resources

- Render Docs: https://render.com/docs
- Vercel Docs: https://vercel.com/docs
- Gemini API: https://ai.google.dev/
- Azure Speech: https://azure.microsoft.com/en-us/services/cognitive-services/speech-services/

---

## 🎯 Các bước tiếp theo

1. ✅ Deploy backend lên Render
2. ✅ Copy backend URL
3. ✅ Update `.env.production` với backend URL
4. ✅ Push code
5. ✅ Deploy frontend lên Vercel
6. ✅ Update CORS config
7. ✅ Test production app

**Thời gian deploy ước tính: 15-20 phút**
