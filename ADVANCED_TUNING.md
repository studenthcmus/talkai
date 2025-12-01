# Advanced Performance Tuning Guide

## 1. Backend Performance Analysis

### CPU Profiling
```bash
# Run with profiler
node --prof dist/main

# Analyze
node --prof-process isolate-*.log > profile.txt
cat profile.txt
```

### Memory Profiling
```bash
# Heap snapshot
node --heap-prof dist/main
# Analyze in Chrome DevTools
```

## 2. Database Caching Strategy (Recommended for Production)

### Redis Integration
```typescript
import * as redis from 'redis';

// In app.service.ts
private redisClient: redis.RedisClient;

async onModuleInit() {
  this.redisClient = redis.createClient({
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD,
  });
  await this.redisClient.connect();
}

async chatWithAudio(filePath: string, threadId: string): Promise<any> {
  const cacheKey = `chat:${threadId}:${hash(audioFile)}`;
  const cached = await this.redisClient.get(cacheKey);
  
  if (cached) {
    return JSON.parse(cached);
  }
  
  const result = await this.processAudio(...);
  await this.redisClient.setEx(cacheKey, 3600, JSON.stringify(result));
  return result;
}
```

## 3. Database Connection Pooling

### TypeORM/Prisma (if using database)
```typescript
// app.module.ts
import { TypeOrmModule } from '@nestjs/typeorm';

TypeOrmModule.forRoot({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: 5432,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  pool: {
    min: 2,
    max: 10,
  },
})
```

## 4. Worker Threads for Heavy Processing

```typescript
// For heavy Gemini processing
import { Worker } from 'worker_threads';

async processAudioInWorker(audioPath: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const worker = new Worker('./audio-processor.worker.ts');
    
    worker.on('message', (result) => {
      resolve(result);
      worker.terminate();
    });
    
    worker.on('error', reject);
    worker.postMessage({ audioPath });
  });
}
```

## 5. Message Queue for Async Processing

```typescript
// bullmq for job queue
import { Queue } from 'bullmq';
import Redis from 'ioredis';

const redis = new Redis();
const audioQueue = new Queue('audio-processing', { connection: redis });

// Enqueue job
await audioQueue.add('process-audio', { filePath, threadId });

// Process jobs
audioQueue.process('process-audio', async (job) => {
  return await this.chatWithAudio(job.data.filePath, job.data.threadId);
});
```

## 6. Frontend Advanced Optimizations

### Lazy Load React Icons
```typescript
import { lazy } from 'react';

const FaMicrophone = lazy(() => 
  import('react-icons/fa').then(mod => ({ default: mod.FaMicrophone }))
);
```

### Service Worker for Offline Support
```typescript
// In main.jsx
if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
  navigator.serviceWorker.register('/service-worker.js');
}
```

### Implement Message Virtualization
```typescript
import { FixedSizeList } from 'react-window';

// For 1000+ messages, only render visible items
<FixedSizeList
  height={600}
  itemCount={messages.length}
  itemSize={80}
  width="100%"
>
  {({ index, style }) => (
    <MessageItem 
      style={style} 
      message={messages[index]} 
    />
  )}
</FixedSizeList>
```

## 7. Network Optimization

### CDN for Static Assets
```javascript
// vite.config.js
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        assetFileNames: 'assets/[hash][extname]',
      }
    }
  }
})
// Then upload dist/ to CDN (CloudFlare, AWS CloudFront, etc.)
```

### Compression Levels
```typescript
// Adjust compression in main.ts
import compression from 'compression';

app.use(compression({ 
  level: 6, // Higher = more compression, more CPU
  threshold: 1024 // Only compress > 1KB
}));
```

## 8. Monitoring & Alerts

### Application Performance Monitoring (APM)
```typescript
// datadog, New Relic, or Sentry
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 0.1,
});

app.use(Sentry.Handlers.requestHandler());
```

### Logging Strategy
```typescript
// Use structured logging
import * as winston from 'winston';

const logger = winston.createLogger({
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});
```

## 9. Load Testing

### k6 Script
```javascript
// load-test.js
import http from 'k6/http';
import { check } from 'k6';

export let options = {
  stages: [
    { duration: '2m', target: 100 },
    { duration: '5m', target: 100 },
    { duration: '2m', target: 0 },
  ],
};

export default function () {
  let response = http.post('http://localhost:3000/api/chat', {
    audio: /* audio blob */,
    threadId: 'test-user',
  });
  
  check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 3s': (r) => r.timings.duration < 3000,
  });
}
```

Run with: `k6 run load-test.js`

## 10. Environment-Specific Optimizations

### Production Checklist
- [ ] Enable gzip compression
- [ ] Enable browser caching (Set-Cache-Control headers)
- [ ] Use CDN for static assets
- [ ] Enable database connection pooling
- [ ] Set up Redis for caching
- [ ] Enable request rate limiting
- [ ] Set up monitoring & alerts
- [ ] Use HTTPS/TLS
- [ ] Set proper CORS policies
- [ ] Implement request timeout handling
- [ ] Regular database backups
- [ ] Load balancer with health checks

### Performance Targets
- First Response: < 2s
- Response Size: < 50KB
- Lighthouse Score: > 80
- Error Rate: < 0.1%
- P95 Latency: < 3s

## 11. Scaling Strategies

### Horizontal Scaling
```yaml
# kubernetes deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: english-ai-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: english-ai-backend
  template:
    metadata:
      labels:
        app: english-ai-backend
    spec:
      containers:
      - name: backend
        image: english-ai-backend:latest
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
```

### Rate Limiting
```typescript
import { ThrottlerModule } from '@nestjs/throttler';

ThrottlerModule.forRoot([
  {
    ttl: 60000,
    limit: 10,
  },
])
```

---

**Next Steps**:
1. Profile your app with these tools
2. Identify bottlenecks
3. Implement one optimization at a time
4. Measure improvements with load testing
5. Monitor in production
