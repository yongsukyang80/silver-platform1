#!/bin/bash

# Installation Check Script
# 설치 상태를 확인하는 스크립트

echo "🔍 Silver Platform 설치 상태 확인"
echo "================================"

# Check Node.js
if command -v node >/dev/null 2>&1; then
    NODE_VERSION=$(node --version)
    echo "✅ Node.js: $NODE_VERSION"
    
    # Check if version is >= 18
    VERSION_NUMBER=$(echo $NODE_VERSION | sed 's/v//' | cut -d. -f1)
    if [ "$VERSION_NUMBER" -ge 18 ]; then
        echo "   👍 버전이 요구사항을 만족합니다 (>=18.0.0)"
    else
        echo "   ⚠️  버전이 낮습니다. v18.0.0 이상 필요"
    fi
else
    echo "❌ Node.js: 설치되지 않음"
    echo "   📥 다운로드: https://nodejs.org/"
fi

# Check npm
if command -v npm >/dev/null 2>&1; then
    NPM_VERSION=$(npm --version)
    echo "✅ npm: v$NPM_VERSION"
else
    echo "❌ npm: 설치되지 않음"
fi

# Check PostgreSQL
if command -v psql >/dev/null 2>&1; then
    PSQL_VERSION=$(psql --version | awk '{print $3}')
    echo "✅ PostgreSQL: $PSQL_VERSION"
    
    # Check if service is running
    if pg_isready >/dev/null 2>&1; then
        echo "   🟢 PostgreSQL 서비스 실행 중"
    else
        echo "   🔴 PostgreSQL 서비스 중지됨"
        echo "   💡 시작 명령: brew services start postgresql"
    fi
else
    echo "❌ PostgreSQL: 설치되지 않음"
    echo "   💡 설치 명령: brew install postgresql"
fi

# Check if we're in the right directory
if [ -f "package.json" ] && [ -f "setup.sh" ]; then
    echo "✅ Silver Platform 프로젝트 디렉토리"
else
    echo "❌ Silver Platform 프로젝트 디렉토리가 아님"
    echo "   💡 cd /Users/a14622/Documents/Silver"
fi

echo ""
echo "📋 다음 단계:"

if ! command -v node >/dev/null 2>&1; then
    echo "1. Node.js 설치: https://nodejs.org/"
    echo "2. 터미널 재시작"
    echo "3. 이 스크립트 다시 실행: ./check-installation.sh"
elif ! command -v psql >/dev/null 2>&1; then
    echo "1. PostgreSQL 설치 필요"
    echo "2. Silver Platform 설치: ./setup.sh"
else
    echo "1. Silver Platform 설치: ./setup.sh"
    echo "2. 개발 서버 시작: ./setup.sh --start"
    echo "3. 브라우저 접속: http://localhost:3000"
fi

