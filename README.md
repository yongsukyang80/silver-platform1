# Silver - 요양원 매칭 플랫폼

## 📋 서비스 구조

### 1. 사용자(가족) 웹/앱
- 요양원 검색/필터
- 예약/결제
- 후기 열람·작성

### 2. 기관 전용 대시보드 (웹 기반 SaaS)
- 리드 관리
- 예약 일정 관리
- 후기 관리
- 통계 리포트

### 3. 운영자 어드민
- 기관 승인·인증 관리
- 광고/노출 설정
- 고객지원 티켓 관리

## 🛠 기술 스택

- **Frontend**: React (웹), Flutter (앱)
- **Backend**: Node.js + Express + TypeScript, GraphQL/REST
- **Database**: PostgreSQL + Redis 캐시
- **Storage**: AWS S3 (이미지)
- **Infrastructure**: AWS (EC2, RDS, Lambda, CloudFront)
- **Payment**: KG이니시스, Toss
- **Notifications**: 카카오톡 알림톡, 이메일

## 🏗 프로젝트 구조

```
/
├── backend/          # Node.js API 서버
├── frontend/         # 사용자용 React 웹앱
├── dashboard/        # 기관용 대시보드
├── admin/           # 운영자 어드민 패널
├── shared/          # 공통 타입 및 유틸리티
├── docs/            # API 문서 및 기술 문서
└── infrastructure/  # 인프라 설정 파일
```

## 🚀 빠른 시작

### 자동 설치 (권장)

```bash
# 저장소 클론
git clone <repository-url>
cd Silver

# 자동 설치 스크립트 실행
./setup.sh

# 개발 서버 시작
./setup.sh --start
```

### 수동 설치

#### 1. 사전 요구사항

- **Node.js** >= 18.0.0
- **PostgreSQL** >= 12.0
- **Redis** (권장, 캐싱용)
- **npm** or **yarn**

#### 2. 의존성 설치

```bash
# 루트 의존성 설치
npm install

# 모든 워크스페이스 의존성 설치
npm run install:all
```

#### 3. 데이터베이스 설정

```bash
# PostgreSQL 데이터베이스 생성
createdb -U postgres silver_platform

# 스키마 적용
psql -U postgres -d silver_platform -f backend/src/config/schema.sql
```

#### 4. 환경 변수 설정

```bash
# 백엔드 환경 파일 복사 및 수정
cp backend/env.example backend/.env
# backend/.env 파일을 열어서 실제 값으로 수정하세요
```

#### 5. 프로젝트 빌드

```bash
# 모든 프로젝트 빌드
npm run build:all
```

#### 6. 개발 서버 실행

```bash
# 백엔드 서버 (http://localhost:5000)
npm run dev:backend

# 사용자 프론트엔드 (http://localhost:3000)
npm run dev:frontend

# 기관 대시보드 (http://localhost:3001)
npm run dev:dashboard

# 어드민 패널 (http://localhost:3002)
npm run dev:admin
```

## 🔧 개발 환경

### 환경 변수 설정

`backend/.env` 파일에서 다음 변수들을 설정하세요:

```env
# 서버 설정
NODE_ENV=development
PORT=5000

# 데이터베이스
DATABASE_URL=postgresql://postgres:password@localhost:5432/silver_platform
DB_HOST=localhost
DB_PORT=5432
DB_NAME=silver_platform
DB_USER=postgres
DB_PASSWORD=your_password

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT 토큰
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# AWS S3 (이미지 업로드)
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
S3_BUCKET_NAME=silver-platform-uploads

# 결제 게이트웨이
TOSS_CLIENT_KEY=your-toss-client-key
TOSS_SECRET_KEY=your-toss-secret-key

# 알림 서비스
KAKAO_API_KEY=your-kakao-api-key
```

### 스크립트 명령어

```bash
# 개발 서버 시작/중지
./setup.sh --start    # 모든 개발 서버 시작
./setup.sh --stop     # 모든 개발 서버 중지

# 개별 서비스 실행
npm run dev:backend      # 백엔드 API 서버
npm run dev:frontend     # 사용자 웹앱
npm run dev:dashboard    # 기관 대시보드
npm run dev:admin        # 관리자 패널

# 빌드
npm run build:all        # 모든 프로젝트 빌드
npm run build:backend    # 백엔드만 빌드
npm run build:frontend   # 프론트엔드만 빌드

# 테스트
npm run test:all         # 모든 테스트 실행
npm run lint:all         # 모든 린트 검사

# 기타
npm run clean           # 빌드 파일 정리
```

## 🌐 API 엔드포인트

### 인증 API
- `POST /api/auth/login` - 사용자 로그인
- `POST /api/auth/register` - 사용자 회원가입
- `POST /api/auth/logout` - 로그아웃
- `POST /api/auth/refresh` - 토큰 새로고침

### 요양원 API
- `GET /api/institutions` - 요양원 목록 조회
- `GET /api/institutions/:id` - 요양원 상세 조회
- `GET /api/search/institutions` - 요양원 검색

### 예약 API
- `POST /api/bookings` - 예약 생성
- `GET /api/bookings` - 사용자 예약 목록
- `PUT /api/bookings/:id` - 예약 수정

### 리뷰 API
- `POST /api/reviews` - 리뷰 작성
- `GET /api/reviews/institution/:id` - 기관별 리뷰 조회

자세한 API 문서는 개발 서버 실행 후 `http://localhost:5000/api-docs`에서 확인할 수 있습니다.

## 🐛 문제 해결

### 일반적인 문제들

**1. 데이터베이스 연결 오류**
```bash
# PostgreSQL 서비스 상태 확인
pg_isready

# PostgreSQL 시작
# macOS: brew services start postgresql
# Ubuntu: sudo service postgresql start
```

**2. 포트 충돌**
```bash
# 포트 사용 중인 프로세스 확인
lsof -i :5000  # 백엔드 포트
lsof -i :3000  # 프론트엔드 포트

# 프로세스 종료
kill -9 <PID>
```

**3. 권한 오류**
```bash
# npm 권한 문제 해결
sudo chown -R $(whoami) ~/.npm
```

**4. 캐시 문제**
```bash
# npm 캐시 정리
npm cache clean --force

# node_modules 재설치
rm -rf node_modules package-lock.json
npm install
```

## 📊 핵심 모듈

1. **매칭 엔진**: 조건 기반 필터링 + AI 추천
2. **예약/결제 모듈**: 실시간 예약 관리
3. **후기/평판 관리**: 신고 처리, 답변 기능
4. **리드 관리**: CPL 기반 리드 집계
5. **통계 리포트**: 전환율 분석, 유입 분석
