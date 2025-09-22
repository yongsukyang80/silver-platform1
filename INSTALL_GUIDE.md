# Silver Platform 설치 가이드

## 🎯 시스템 요구사항

- **운영체제**: macOS, Linux, Windows
- **Node.js**: >= 18.0.0 (LTS 권장)
- **PostgreSQL**: >= 12.0
- **Redis**: (선택사항, 캐싱용)
- **메모리**: 최소 4GB RAM
- **저장공간**: 최소 2GB

## 📋 사전 준비사항

### 1. Node.js 설치

#### macOS - Homebrew 방법 (권장)
```bash
# Homebrew 설치 (미설치시)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Node.js 설치
brew install node

# 설치 확인
node --version  # v18.0.0 이상이어야 함
npm --version
```

#### macOS - 공식 설치 파일
1. https://nodejs.org/에서 LTS 버전 다운로드
2. .pkg 파일 실행하여 설치

#### macOS/Linux - NVM 방법 (개발자 권장)
```bash
# NVM 설치
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.zshrc  # 또는 ~/.bashrc

# Node.js LTS 설치
nvm install --lts
nvm use --lts
```

### 2. PostgreSQL 설치

#### macOS
```bash
# Homebrew 사용
brew install postgresql
brew services start postgresql

# 또는 Postgres.app 다운로드
# https://postgresapp.com/
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 3. Redis 설치 (선택사항)

#### macOS
```bash
brew install redis
brew services start redis
```

#### Linux
```bash
sudo apt install redis-server
sudo systemctl start redis
```

## 🚀 Silver Platform 설치

### 1. 저장소 클론 및 이동
```bash
git clone <your-repository-url>
cd Silver
```

### 2. 자동 설치 (권장)
```bash
# 실행 권한 부여
chmod +x setup.sh

# 자동 설치 실행
./setup.sh
```

### 3. 수동 설치 (문제 발생시)

#### a) 의존성 설치
```bash
# 루트 패키지 설치
npm install

# 모든 워크스페이스 패키지 설치
npm run install:all
```

#### b) 데이터베이스 설정
```bash
# PostgreSQL 사용자로 데이터베이스 생성
createdb -U postgres silver_platform

# 스키마 적용
psql -U postgres -d silver_platform -f backend/src/config/schema.sql
```

#### c) 환경 변수 설정
```bash
# 환경 파일 복사
cp backend/env.example backend/.env

# 환경 파일 편집 (실제 값으로 수정)
vim backend/.env  # 또는 nano backend/.env
```

**backend/.env 필수 설정:**
```env
# 데이터베이스
DB_HOST=localhost
DB_PORT=5432
DB_NAME=silver_platform
DB_USER=postgres
DB_PASSWORD=your_password

# JWT 시크릿 (보안키 생성 필요)
JWT_SECRET=your-super-secure-secret-key-here

# 기타 기본값들
NODE_ENV=development
PORT=5000
```

#### d) 프로젝트 빌드
```bash
npm run build:all
```

## 🎮 실행하기

### 개발 서버 시작
```bash
# 자동 시작
./setup.sh --start

# 수동 시작 (개별 터미널에서)
npm run dev:backend   # 터미널 1
npm run dev:frontend  # 터미널 2
```

### 접속 확인
- **프론트엔드**: http://localhost:3000
- **백엔드 API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

## 🔧 문제 해결

### Node.js 관련 문제

**오류**: `Node.js is not installed`
```bash
# 설치 확인
which node
node --version

# PATH 추가 (필요시)
echo 'export PATH="/usr/local/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

**오류**: `npm command not found`
```bash
# npm 재설치
brew reinstall node
# 또는 Node.js 공식 사이트에서 재다운로드
```

### PostgreSQL 관련 문제

**오류**: `psql: FATAL: database "silver_platform" does not exist`
```bash
# 데이터베이스 생성
createdb -U postgres silver_platform
```

**오류**: `psql: FATAL: role "postgres" does not exist`
```bash
# PostgreSQL 사용자 생성
createuser -s postgres
# 또는
sudo -u postgres createuser -s $USER
```

**오류**: `connection refused`
```bash
# PostgreSQL 서비스 시작
brew services start postgresql        # macOS
sudo systemctl start postgresql      # Linux
```

### 권한 관련 문제

**오류**: `EACCES: permission denied`
```bash
# npm 권한 수정
sudo chown -R $(whoami) ~/.npm
sudo chown -R $(whoami) /usr/local/lib/node_modules
```

### 포트 관련 문제

**오류**: `Port 3000/5000 already in use`
```bash
# 포트 사용 프로세스 확인
lsof -i :3000
lsof -i :5000

# 프로세스 종료
kill -9 <PID>

# 또는 서버 중지 스크립트 사용
./setup.sh --stop
```

### 메모리/성능 관련

**증상**: 느린 빌드 속도
```bash
# npm 캐시 정리
npm cache clean --force

# node_modules 재설치
rm -rf node_modules package-lock.json
npm install
```

## 📞 추가 지원

설치 중 문제가 발생하면:

1. **로그 확인**: `backend.log`, `frontend.log` 파일 내용 확인
2. **버전 확인**: Node.js, npm, PostgreSQL 버전이 요구사항에 맞는지 확인
3. **방화벽 설정**: 포트 3000, 5000이 차단되지 않았는지 확인
4. **디스크 공간**: 충분한 저장공간이 있는지 확인

## ✅ 설치 완료 체크리스트

- [ ] Node.js >= 18.0.0 설치 완료
- [ ] PostgreSQL 설치 및 실행 중
- [ ] Redis 설치 (선택사항)
- [ ] 프로젝트 클론 완료
- [ ] 의존성 설치 완료 (`npm install`)
- [ ] 데이터베이스 생성 및 스키마 적용
- [ ] 환경 변수 설정 (`backend/.env`)
- [ ] 프로젝트 빌드 성공
- [ ] 개발 서버 실행 성공
- [ ] 웹사이트 접속 확인 (http://localhost:3000)
- [ ] API 헬스체크 성공 (http://localhost:5000/health)

모든 항목이 완료되면 Silver Platform을 정상적으로 사용할 수 있습니다! 🎉

