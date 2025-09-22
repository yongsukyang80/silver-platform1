#!/bin/bash

# Silver Platform 배포 스크립트
# Railway, Vercel, 또는 다른 플랫폼에 배포하기 위한 준비 스크립트

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "\n${BLUE}=====================================${NC}"
    echo -e "${BLUE} Silver Platform 배포 준비${NC}"
    echo -e "${BLUE}=====================================${NC}\n"
}

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Initialize Git if not already
setup_git() {
    if [ ! -d ".git" ]; then
        print_status "Git 저장소 초기화 중..."
        git init
        git add .
        git commit -m "Initial commit: Silver Platform"
        print_success "Git 저장소 초기화 완료"
        
        echo ""
        print_warning "다음 단계를 수행하세요:"
        echo "1. GitHub에서 새 저장소 생성: https://github.com/new"
        echo "2. 다음 명령어 실행:"
        echo "   git remote add origin https://github.com/USERNAME/REPOSITORY.git"
        echo "   git push -u origin main"
        echo ""
    else
        print_success "Git 저장소가 이미 설정되어 있습니다"
    fi
}

# Generate production secrets
generate_secrets() {
    print_status "프로덕션 시크릿 생성 중..."
    
    if command_exists openssl; then
        JWT_SECRET=$(openssl rand -base64 32)
        REFRESH_TOKEN_SECRET=$(openssl rand -base64 32)
        
        echo ""
        print_success "환경변수 시크릿이 생성되었습니다:"
        echo "JWT_SECRET=$JWT_SECRET"
        echo "REFRESH_TOKEN_SECRET=$REFRESH_TOKEN_SECRET"
        echo ""
        print_warning "이 값들을 안전한 곳에 저장하고 배포 플랫폼에 설정하세요!"
        echo ""
    else
        print_warning "OpenSSL이 없습니다. 수동으로 강력한 시크릿을 생성하세요."
    fi
}

# Create deployment configuration files
create_deployment_files() {
    print_status "배포 설정 파일 생성 중..."
    
    # Vercel configuration
    cat > vercel.json << 'EOF'
{
  "version": 2,
  "name": "silver-platform-frontend",
  "builds": [
    {
      "src": "frontend/package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    }
  ],
  "routes": [
    {
      "handle": "filesystem"
    },
    {
      "src": "/.*",
      "dest": "/frontend/dist/index.html"
    }
  ]
}
EOF

    # Dockerfile for backend
    cat > Dockerfile << 'EOF'
# Use Node.js LTS version
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY backend/package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy backend source
COPY backend/ ./

# Build TypeScript
RUN npm run build

# Expose port
EXPOSE $PORT

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:$PORT/health || exit 1

# Start application
CMD ["npm", "start"]
EOF

    # Docker Compose for local testing
    cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  backend:
    build: .
    ports:
      - "5001:5001"
    environment:
      - NODE_ENV=production
      - PORT=5001
      - DATABASE_URL=postgresql://silver:password@db:5432/silver_platform
      - JWT_SECRET=your-jwt-secret-here
      - REFRESH_TOKEN_SECRET=your-refresh-secret-here
    depends_on:
      - db
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:5001/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  db:
    image: postgres:14-alpine
    environment:
      - POSTGRES_DB=silver_platform
      - POSTGRES_USER=silver
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./backend/src/config/schema.sql:/docker-entrypoint-initdb.d/schema.sql
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U silver -d silver_platform"]
      interval: 30s
      timeout: 10s
      retries: 3

  frontend:
    build:
      context: .
      dockerfile: Dockerfile.frontend
    ports:
      - "3000:80"
    depends_on:
      - backend

volumes:
  postgres_data:
EOF

    # Frontend Dockerfile
    cat > Dockerfile.frontend << 'EOF'
# Build stage
FROM node:18-alpine as build

WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
EOF

    # Nginx configuration
    cat > nginx.conf << 'EOF'
events {
    worker_connections 1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    sendfile        on;
    keepalive_timeout  65;

    server {
        listen       80;
        server_name  localhost;

        location / {
            root   /usr/share/nginx/html;
            index  index.html index.htm;
            try_files $uri $uri/ /index.html;
        }

        location /api {
            proxy_pass http://backend:5001;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
        }

        error_page   500 502 503 504  /50x.html;
        location = /50x.html {
            root   /usr/share/nginx/html;
        }
    }
}
EOF

    print_success "배포 설정 파일들이 생성되었습니다!"
}

# Create production environment template
create_env_template() {
    print_status "프로덕션 환경변수 템플릿 생성 중..."
    
    cat > .env.production << 'EOF'
# 프로덕션 환경변수 템플릿
# 이 파일을 배포 플랫폼의 환경변수로 설정하세요

# 서버 설정
NODE_ENV=production
PORT=$PORT  # Railway/Heroku에서 자동 제공

# 데이터베이스 (배포 플랫폼에서 자동 생성)
DATABASE_URL=$DATABASE_URL

# JWT 시크릿 (deploy.sh에서 생성된 값 사용)
JWT_SECRET=your-generated-jwt-secret-here
JWT_EXPIRES_IN=7d
REFRESH_TOKEN_SECRET=your-generated-refresh-secret-here
REFRESH_TOKEN_EXPIRES_IN=30d

# 프론트엔드 URL (배포 후 실제 도메인으로 변경)
FRONTEND_URL=https://your-frontend-domain.vercel.app
DASHBOARD_URL=https://dashboard.your-domain.com
ADMIN_URL=https://admin.your-domain.com

# Redis (선택사항 - Railway Redis 사용시)
REDIS_URL=$REDIS_URL

# AWS S3 (이미지 업로드용)
AWS_REGION=ap-northeast-2
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
S3_BUCKET_NAME=silver-platform-uploads

# 이메일 (SendGrid 등)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
EMAIL_FROM=noreply@your-domain.com

# 결제 게이트웨이
TOSS_CLIENT_KEY=your-toss-client-key
TOSS_SECRET_KEY=your-toss-secret-key

# 외부 API
KAKAO_API_KEY=your-kakao-api-key
GOOGLE_MAPS_API_KEY=your-google-maps-api-key

# 보안
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
EOF

    print_success "환경변수 템플릿이 .env.production에 생성되었습니다"
}

# Test production build
test_production_build() {
    print_status "프로덕션 빌드 테스트 중..."
    
    # Test backend build
    cd backend
    NODE_ENV=production npm run build
    cd ..
    
    # Test frontend build
    cd frontend
    NODE_ENV=production npm run build
    cd ..
    
    print_success "프로덕션 빌드 테스트 완료!"
}

# Main function
main() {
    print_header
    
    print_status "배포 준비를 시작합니다..."
    
    # Check prerequisites
    if ! command_exists git; then
        print_error "Git이 설치되어 있지 않습니다!"
        exit 1
    fi
    
    if ! command_exists node; then
        print_error "Node.js가 설치되어 있지 않습니다!"
        exit 1
    fi
    
    # Run setup steps
    setup_git
    generate_secrets
    create_deployment_files
    create_env_template
    test_production_build
    
    print_success "\n🎉 배포 준비가 완료되었습니다!"
    
    echo ""
    echo "📋 다음 단계:"
    echo "1. GitHub 저장소에 코드 푸시"
    echo "2. 배포 플랫폼 선택:"
    echo "   🚂 Railway: https://railway.app (추천)"
    echo "   🔺 Vercel: https://vercel.com (프론트엔드)"
    echo "   🎨 Render: https://render.com (풀스택)"
    echo "3. 환경변수를 .env.production 파일 참고하여 설정"
    echo "4. 도메인 연결 (선택사항)"
    echo ""
    echo "🚀 10분 내 배포 완료 가능!"
}

# Handle command line arguments
case "${1:-}" in
    --docker)
        print_status "Docker 배포 테스트 실행..."
        docker-compose up --build
        ;;
    --secrets)
        generate_secrets
        ;;
    *)
        main
        ;;
esac
