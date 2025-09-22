#!/bin/bash

# Silver Platform Prerequisites Installer
# macOS 시스템에서 필요한 도구들을 자동으로 설치합니다.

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
    echo -e "${BLUE} Silver Platform Prerequisites${NC}"
    echo -e "${BLUE}=====================================${NC}\n"
}

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Install Homebrew
install_homebrew() {
    if command_exists brew; then
        print_success "Homebrew is already installed"
    else
        print_status "Installing Homebrew..."
        /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
        
        # Add to PATH for Apple Silicon Macs
        if [[ -f "/opt/homebrew/bin/brew" ]]; then
            echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
            eval "$(/opt/homebrew/bin/brew shellenv)"
        fi
        
        print_success "Homebrew installed successfully"
    fi
}

# Install Node.js
install_nodejs() {
    if command_exists node; then
        NODE_VERSION=$(node -v | sed 's/v//')
        print_success "Node.js version $NODE_VERSION is already installed"
        
        # Check version
        REQUIRED_VERSION="18.0.0"
        if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" = "$REQUIRED_VERSION" ]; then
            print_success "Node.js version is supported"
        else
            print_warning "Node.js version $NODE_VERSION is below required version 18.0.0"
            print_status "Upgrading Node.js..."
            brew upgrade node
        fi
    else
        print_status "Installing Node.js..."
        brew install node
        print_success "Node.js installed successfully"
        
        # Verify installation
        if command_exists node; then
            NODE_VERSION=$(node -v)
            print_success "Node.js $NODE_VERSION installed"
        else
            print_error "Node.js installation failed"
            exit 1
        fi
    fi
}

# Install PostgreSQL
install_postgresql() {
    if command_exists psql; then
        print_success "PostgreSQL is already installed"
    else
        print_status "Installing PostgreSQL..."
        brew install postgresql
        print_success "PostgreSQL installed successfully"
    fi
    
    # Start PostgreSQL service
    print_status "Starting PostgreSQL service..."
    brew services start postgresql || print_warning "PostgreSQL service may already be running"
}

# Install Redis (optional)
install_redis() {
    if command_exists redis-server; then
        print_success "Redis is already installed"
    else
        print_status "Installing Redis..."
        brew install redis
        print_success "Redis installed successfully"
    fi
    
    # Start Redis service
    print_status "Starting Redis service..."
    brew services start redis || print_warning "Redis service may already be running"
}

# Verify installations
verify_installations() {
    print_status "Verifying installations..."
    
    # Check Node.js
    if command_exists node && command_exists npm; then
        NODE_VERSION=$(node -v)
        NPM_VERSION=$(npm -v)
        print_success "✅ Node.js $NODE_VERSION"
        print_success "✅ npm $NPM_VERSION"
    else
        print_error "❌ Node.js or npm not found"
        exit 1
    fi
    
    # Check PostgreSQL
    if command_exists psql; then
        PG_VERSION=$(psql --version | awk '{print $3}')
        print_success "✅ PostgreSQL $PG_VERSION"
        
        # Test connection
        if pg_isready >/dev/null 2>&1; then
            print_success "✅ PostgreSQL service is running"
        else
            print_warning "⚠️  PostgreSQL service is not running"
        fi
    else
        print_error "❌ PostgreSQL not found"
    fi
    
    # Check Redis
    if command_exists redis-server; then
        print_success "✅ Redis installed"
    else
        print_warning "⚠️  Redis not installed (optional)"
    fi
}

# Create database
create_database() {
    print_status "Setting up database..."
    
    # Wait for PostgreSQL to be ready
    for i in {1..30}; do
        if pg_isready >/dev/null 2>&1; then
            break
        fi
        print_status "Waiting for PostgreSQL to start... ($i/30)"
        sleep 1
    done
    
    # Create database if not exists
    if ! psql -U $USER -lqt | cut -d \| -f 1 | grep -qw silver_platform; then
        print_status "Creating database 'silver_platform'..."
        createdb silver_platform || {
            print_warning "Failed to create database. You may need to create it manually:"
            print_status "createdb -U postgres silver_platform"
        }
    else
        print_success "Database 'silver_platform' already exists"
    fi
}

# Main installation function
main() {
    print_header
    
    # Check if we're on macOS
    if [[ "$OSTYPE" != "darwin"* ]]; then
        print_error "This script is designed for macOS only"
        print_status "Please refer to INSTALL_GUIDE.md for other systems"
        exit 1
    fi
    
    print_status "Starting prerequisites installation for macOS..."
    
    # Install tools
    install_homebrew
    install_nodejs
    install_postgresql
    install_redis
    
    # Verify everything is working
    verify_installations
    
    # Create database
    create_database
    
    print_success "\n🎉 All prerequisites installed successfully!"
    print_status "\nNext steps:"
    print_status "1. Run: ./setup.sh"
    print_status "2. Start development: ./setup.sh --start"
    print_status "3. Visit: http://localhost:3000"
    
    echo -e "\n${GREEN}Ready to install Silver Platform!${NC}"
}

# Run main function
main

