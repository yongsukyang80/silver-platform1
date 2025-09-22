# Silver Platform 배포 가이드

## 🌐 배포 옵션 비교

| 방법 | 비용 | 난이도 | 시간 | 특징 |
|------|------|--------|------|------|
| **Railway** | 무료→$5/월 | ⭐⭐ | 10분 | 풀스택, PostgreSQL 포함 |
| **Render** | 무료→$7/월 | ⭐⭐ | 15분 | 풀스택, DB 별도 |
| **Vercel + PlanetScale** | 무료→$20/월 | ⭐⭐⭐ | 20분 | 프론트엔드 최적화 |
| **AWS (EC2)** | $10~50/월 | ⭐⭐⭐⭐ | 1시간+ | 완전 제어, 확장성 |
| **Digital Ocean** | $6~20/월 | ⭐⭐⭐ | 30분 | VPS 기반 |

## 🏆 추천: Railway (가장 쉬움)

Railway가 **가장 쉽고 빠른 방법**입니다:
- ✅ **GitHub 연동** 자동 배포
- ✅ **PostgreSQL** 자동 설치
- ✅ **환경변수** 웹 UI 관리
- ✅ **SSL/도메인** 자동 설정
- ✅ **무료 플랜** 500시간/월

---

## 🚂 방법 1: Railway 배포 (권장)

### 1단계: GitHub 저장소 생성

```bash
# Git 저장소 초기화
git init
git add .
git commit -m "Initial commit: Silver Platform"

# GitHub에서 새 저장소 생성 후
git remote add origin https://github.com/yourusername/silver-platform.git
git push -u origin main
```

### 2단계: Railway 설정

1. **https://railway.app** 접속
2. **"Start a New Project"** 클릭
3. **"Deploy from GitHub repo"** 선택
4. **Silver Platform 저장소** 선택

### 3단계: 백엔드 배포

```bash
# railway.json 생성 (자동 배포 설정)
{
  "build": {
    "builder": "nixpacks"
  },
  "deploy": {
    "startCommand": "cd backend && npm run build && npm start"
  }
}
```

### 4단계: 환경변수 설정

Railway 대시보드에서 환경변수 추가:
```
NODE_ENV=production
PORT=$PORT
DATABASE_URL=$DATABASE_URL (자동 생성됨)
JWT_SECRET=your-super-secure-secret-here
FRONTEND_URL=https://your-frontend-domain
```

### 5단계: PostgreSQL 추가

Railway에서 **"Add Service" → "PostgreSQL"** 클릭

---

## 🌟 방법 2: Vercel + PlanetScale

### 프론트엔드 (Vercel)

1. **https://vercel.com** 접속
2. **GitHub 저장소 연결**
3. **Root Directory**: `frontend` 설정
4. **Build Command**: `npm run build`

### 백엔드 (Railway/Render)

백엔드는 Vercel에 별도 배포하거나 Railway 사용

### 데이터베이스 (PlanetScale)

1. **https://planetscale.com** 접속
2. **새 데이터베이스** 생성
3. **연결 문자열** 복사

---

## 🐳 방법 3: Docker + Digital Ocean

### Dockerfile 생성

```dockerfile
# Backend Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm install
COPY backend/ ./
RUN npm run build
EXPOSE 5001
CMD ["npm", "start"]
```

### docker-compose.yml

```yaml
version: '3.8'
services:
  backend:
    build: .
    ports:
      - "5001:5001"
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/silver_platform
    depends_on:
      - db
  
  db:
    image: postgres:14
    environment:
      POSTGRES_DB: silver_platform
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

---

## 🔧 배포 준비 작업

### 1. 환경변수 보안

```bash
# 프로덕션용 시크릿 생성
JWT_SECRET=$(openssl rand -base64 32)
echo "JWT_SECRET=$JWT_SECRET"
```

### 2. 데이터베이스 마이그레이션

```sql
-- 프로덕션 데이터베이스에 스키마 적용
psql $DATABASE_URL -f backend/src/config/schema.sql
```

### 3. 빌드 최적화

```json
// package.json에 추가
{
  "scripts": {
    "build:prod": "NODE_ENV=production npm run build",
    "start:prod": "NODE_ENV=production npm start"
  }
}
```

---

## 🌐 도메인 연결

### 무료 도메인
- **Freenom**: .tk, .ml, .ga 도메인
- **Railway/Vercel**: 자동 서브도메인 제공

### 유료 도메인
- **Namecheap**, **GoDaddy**: $10~15/년
- **Cloudflare**: DNS + CDN 서비스

### DNS 설정
```
A    @    your-server-ip
A    www  your-server-ip
```

---

## 🔒 보안 설정

### SSL 인증서
```bash
# Let's Encrypt (무료)
certbot --nginx -d yourdomain.com
```

### 방화벽 설정
```bash
# Ubuntu UFW
ufw allow 22    # SSH
ufw allow 80    # HTTP
ufw allow 443   # HTTPS
ufw enable
```

### 환경변수 보안
- ❌ GitHub에 .env 파일 업로드 금지
- ✅ 배포 플랫폼의 환경변수 UI 사용
- ✅ 강력한 JWT 시크릿 사용

---

## 📊 성능 최적화

### 프론트엔드
```bash
# Vite 빌드 최적화
npm run build
# 결과물을 CDN에 업로드
```

### 백엔드
```javascript
// 압축 미들웨어
app.use(compression());

// Redis 캐싱
const redis = new Redis(process.env.REDIS_URL);
```

### 데이터베이스
```sql
-- 인덱스 추가
CREATE INDEX CONCURRENTLY idx_institutions_location 
ON institutions(latitude, longitude);
```

---

## 🔍 모니터링

### 로그 수집
```javascript
// Winston 로거 설정
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: 'error.log', level: 'error' })
  ]
});
```

### 업타임 모니터링
- **UptimeRobot**: 무료 모니터링
- **Pingdom**: 고급 모니터링

---

## 💰 비용 예상

### Railway (추천)
- **개발**: $0/월 (500시간)
- **운영**: $5~10/월

### AWS
- **EC2 t3.micro**: $8.5/월
- **RDS db.t3.micro**: $15/월
- **총**: $25~30/월

### Digital Ocean
- **Droplet 1GB**: $6/월
- **Managed DB**: $15/월
- **총**: $21/월

---

## 🚀 빠른 시작 체크리스트

- [ ] GitHub 저장소 생성
- [ ] Railway 계정 생성
- [ ] 저장소 연결 및 배포
- [ ] PostgreSQL 서비스 추가
- [ ] 환경변수 설정
- [ ] 도메인 연결 (선택)
- [ ] SSL 인증서 설정
- [ ] 테스트 및 모니터링 설정

**가장 빠른 방법: Railway 사용시 10분 내 배포 완료!**
