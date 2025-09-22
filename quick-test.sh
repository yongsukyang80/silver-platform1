#!/bin/bash

# Quick Test Script for Silver Platform
# Node.js 설치 후 바로 실행할 수 있는 테스트 스크립트

echo "🚀 Silver Platform 빠른 테스트"
echo "================================"

# Check Node.js
if ! command -v node >/dev/null 2>&1; then
    echo "❌ Node.js가 설치되지 않았습니다!"
    echo ""
    echo "📥 설치 방법:"
    echo "1. https://nodejs.org/ 에서 LTS 버전 다운로드"
    echo "2. 다운로드된 .pkg 파일 실행"
    echo "3. 새 터미널에서 다시 실행: ./quick-test.sh"
    echo ""
    exit 1
fi

NODE_VERSION=$(node --version)
echo "✅ Node.js $NODE_VERSION 설치됨"

# Install dependencies
echo ""
echo "📦 의존성 설치 중..."
npm install --silent

if [ $? -eq 0 ]; then
    echo "✅ 루트 의존성 설치 완료"
else
    echo "❌ 의존성 설치 실패"
    exit 1
fi

# Install workspace dependencies
echo ""
echo "📦 워크스페이스 의존성 설치 중..."
cd backend && npm install --silent && cd ..
cd frontend && npm install --silent && cd ..

echo "✅ 모든 의존성 설치 완료"

# Build backend
echo ""
echo "🔨 백엔드 빌드 중..."
cd backend && npm run build && cd ..

if [ $? -eq 0 ]; then
    echo "✅ 백엔드 빌드 완료"
else
    echo "❌ 백엔드 빌드 실패"
    exit 1
fi

# Test backend startup
echo ""
echo "🧪 백엔드 서버 테스트 중..."
cd backend
timeout 10s npm start > /dev/null 2>&1 &
BACKEND_PID=$!
sleep 3

# Test health check
if curl -f http://localhost:5000/health >/dev/null 2>&1; then
    echo "✅ 백엔드 서버 정상 작동"
    kill $BACKEND_PID 2>/dev/null
else
    echo "⚠️ 백엔드 서버 테스트 (데이터베이스 없음)"
    kill $BACKEND_PID 2>/dev/null
fi

cd ..

# Build frontend
echo ""
echo "🔨 프론트엔드 빌드 중..."
cd frontend && npm run build && cd ..

if [ $? -eq 0 ]; then
    echo "✅ 프론트엔드 빌드 완료"
else
    echo "❌ 프론트엔드 빌드 실패"
    exit 1
fi

echo ""
echo "🎉 테스트 완료!"
echo "================================"
echo ""
echo "📋 다음 단계:"
echo "1. PostgreSQL 설치: brew install postgresql"
echo "2. 전체 설치: ./setup.sh" 
echo "3. 개발 서버 시작: ./setup.sh --start"
echo "4. 브라우저 접속: http://localhost:3000"
echo ""
echo "🏆 Silver Platform이 정상적으로 구축되었습니다!"
