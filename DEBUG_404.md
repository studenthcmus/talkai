# 🐛 Debug Guide - Lỗi 404

## Lỗi: `Failed to load resource: the server responded with a status of 404`

### ✅ Nguyên Nhân & Giải Pháp

#### **1️⃣ Frontend URL Config**
**Problem Found & Fixed:**
```
❌ Cũ: VITE_API_URL=http://localhost:3000/api/chat
✅ Mới: VITE_API_URL=http://localhost:3000
```
- Code frontend tự thêm `/api/chat`, không cần thêm lần nữa

---

#### **2️⃣ Backend không chạy?**

**Check port 3000:**
```powershell
# Windows - Find process on port 3000
netstat -ano | findstr :3000

# Kill process if needed
taskkill /PID <PID> /F
```

**Check backend status:**
```bash
cd backend-english-ai
npm run start:dev
```

Bạn sẽ thấy:
```
✓ Nest application successfully started
✓ Mapped {/api/chat, POST} route
🚀 Server running on http://localhost:3000
```

---

#### **3️⃣ Frontend config**

**Check `.env` file:**
```bash
cat frontend-english/.env
# Output: VITE_API_URL=http://localhost:3000
```

**Reload Frontend:**
```bash
cd frontend-english
npm run dev
```

Truy cập: http://localhost:5173

---

#### **4️⃣ CORS Issue?**

Nếu console hiển thị:
```
Access to XMLHttpRequest at 'http://localhost:3000/api/chat' 
from origin 'http://localhost:5173' has been blocked by CORS policy
```

**Fix trong `backend-english-ai/src/main.ts`:**
```typescript
app.enableCors({
  origin: 'http://localhost:5173',  // Add this
  credentials: true,
});
```

---

#### **5️⃣ File Upload Issue?**

Ensure `uploads` folder exists:
```bash
# Backend folder
cd backend-english-ai
mkdir uploads
```

---

## ✅ Verification Checklist

- [ ] Backend running on port 3000?
  ```bash
  cd backend-english-ai && npm run start:dev
  ```

- [ ] Frontend `.env` correct?
  ```
  VITE_API_URL=http://localhost:3000
  ```

- [ ] Frontend reloaded?
  ```bash
  cd frontend-english && npm run dev
  ```

- [ ] Can see in DevTools Console:
  ```
  POST http://localhost:3000/api/chat
  Status: 200 OK
  ```

- [ ] `uploads` folder exists?
  ```bash
  backend-english-ai/uploads/
  ```

---

## 🔍 Debug Steps

### Step 1: Open DevTools (F12)

### Step 2: Go to Network Tab

### Step 3: Send a message via microphone

### Step 4: Look for request
- **Method:** POST
- **URL:** http://localhost:3000/api/chat
- **Status:** Should be 200, not 404

### Step 5: If status is 404
```
✗ Backend not running
✗ Wrong port
✗ Wrong URL in .env
✗ CORS blocked
```

---

## 🚀 Quick Fix

```bash
# Terminal 1 - Backend
cd backend-english-ai
npm run start:dev

# Terminal 2 - Frontend
cd frontend-english
npm run dev

# Terminal 3 - Open browser
# Visit: http://localhost:5173
```

---

## 📝 Common Issues

| Error | Cause | Fix |
|-------|-------|-----|
| 404 Not Found | Backend down | Start backend on 3000 |
| CORS error | Wrong origin | Check enableCors() in main.ts |
| Cannot POST | Wrong endpoint | URL should be /api/chat |
| Cannot read file | uploads folder missing | mkdir uploads |
| Network timeout | Backend slow | Check Gemini API quota |

---

## ✨ Expected Flow

```
User speaks
    ↓
Frontend records audio
    ↓
POST to http://localhost:3000/api/chat ← This should return 200
    ↓
Backend receives audio
    ↓
Process with Gemini + Azure
    ↓
Return JSON response
    ↓
Frontend displays reply
    ↓
TTS plays response
```

---

**Status**: Check the checklist above! 🚀
