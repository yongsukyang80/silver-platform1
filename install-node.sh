#!/bin/bash

# Node.js Quick Installer for macOS
# macOS에서 Node.js를 빠르게 설치하는 스크립트

echo "🚀 Node.js 설치 도우미"
echo "====================="

# Check if already installed
if command -v node >/dev/null 2>&1; then
    NODE_VERSION=$(node --version)
    echo "✅ Node.js $NODE_VERSION 이미 설치되어 있습니다!"
    echo "바로 테스트를 실행하세요: ./quick-test.sh"
    exit 0
fi

echo "📥 Node.js 설치 방법을 선택하세요:"
echo ""
echo "1. 🌐 웹 브라우저로 공식 사이트에서 다운로드 (권장)"
echo "2. 🍺 Homebrew로 자동 설치"
echo "3. 📋 수동 설치 가이드"
echo ""

while true; do
    read -p "선택하세요 (1-3): " choice
    case $choice in
        1)
            echo ""
            echo "🌐 웹 브라우저 설치 방법:"
            echo "1. https://nodejs.org/ 접속"
            echo "2. 'Download Node.js (LTS)' 클릭"
            echo "3. 다운로드된 .pkg 파일 실행"
            echo "4. 설치 완료 후 새 터미널에서: ./quick-test.sh"
            echo ""
            echo "🔗 브라우저에서 열기..."
            open "https://nodejs.org/"
            break
            ;;
        2)
            echo ""
            echo "🍺 Homebrew로 설치 중..."
            
            # Check if Homebrew is installed
            if ! command -v brew >/dev/null 2>&1; then
                echo "📦 Homebrew 먼저 설치 중..."
                echo "관리자 비밀번호를 입력하세요:"
                /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
                
                # Add to PATH for Apple Silicon Macs
                if [[ -f "/opt/homebrew/bin/brew" ]]; then
                    echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
                    eval "$(/opt/homebrew/bin/brew shellenv)"
                fi
            fi
            
            echo "📦 Node.js 설치 중..."
            brew install node
            
            if command -v node >/dev/null 2>&1; then
                NODE_VERSION=$(node --version)
                echo "✅ Node.js $NODE_VERSION 설치 완료!"
                echo "이제 테스트를 실행하세요: ./quick-test.sh"
            else
                echo "❌ 설치 실패. 웹 브라우저 방법을 시도해보세요."
            fi
            break
            ;;
        3)
            echo ""
            echo "📋 수동 설치 가이드:"
            echo ""
            echo "=== macOS 설치 ===  "
            echo "1. Safari/Chrome에서 https://nodejs.org/ 접속"
            echo "2. 'Download Node.js (LTS)' 버튼 클릭"
            echo "3. node-v20.x.x.pkg 파일 다운로드 대기"
            echo "4. Downloads 폴더에서 .pkg 파일 더블클릭"
            echo "5. 설치 마법사에서 'Continue' → 'Install'"
            echo "6. 관리자 비밀번호 입력"
            echo "7. 설치 완료 후 '터미널' 앱 재시작"
            echo "8. 터미널에서 확인: node --version"
            echo "9. Silver 폴더로 이동: cd /Users/a14622/Documents/Silver"
            echo "10. 테스트 실행: ./quick-test.sh"
            echo ""
            echo "=== 문제 해결 ===  "
            echo "• 'command not found' 오류 시 터미널 재시작"
            echo "• 권한 오류 시 관리자 계정으로 로그인"
            echo ""
            break
            ;;
        *)
            echo "올바른 번호를 선택하세요 (1-3)"
            ;;
    esac
done

echo ""
echo "🎯 설치 완료 후 다음 단계:"
echo "1. 새 터미널 열기"
echo "2. cd /Users/a14622/Documents/Silver"
echo "3. ./quick-test.sh 실행"
echo ""
echo "Silver Platform 테스트 준비 완료! 🚀"
