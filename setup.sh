#!/bin/bash

# Silver Platform Setup Script
# 요양원 매칭 플랫폼 자동 설치 스크립트

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Print colored output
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
    echo -e "${BLUE} Silver Platform Setup${NC}"
    echo -e "${BLUE}=====================================${NC}\n"
}

# Check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check Node.js version
check_node_version() {
    if command_exists node; then
        NODE_VERSION=$(node -v | sed 's/v//')
        REQUIRED_VERSION="18.0.0"
        
        if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" = "$REQUIRED_VERSION" ]; then
            print_success "Node.js version $NODE_VERSION is supported"
        else
            print_error "Node.js version $NODE_VERSION is not supported. Please install Node.js >= 18.0.0"
            exit 1
        fi
    else
        print_error "Node.js is not installed. Please install Node.js >= 18.0.0"
        exit 1
    fi
}

# Check PostgreSQL
check_postgresql() {
    if command_exists psql; then
        print_success "PostgreSQL is installed"
        
        # Check if PostgreSQL service is running
        if pg_isready >/dev/null 2>&1; then
            print_success "PostgreSQL service is running"
        else
            print_warning "PostgreSQL service is not running. Please start PostgreSQL service."
            print_status "On macOS: brew services start postgresql"
            print_status "On Ubuntu: sudo service postgresql start"
        fi
    else
        print_error "PostgreSQL is not installed. Please install PostgreSQL"
        print_status "On macOS: brew install postgresql"
        print_status "On Ubuntu: sudo apt-get install postgresql postgresql-contrib"
        exit 1
    fi
}

# Check Redis
check_redis() {
    if command_exists redis-server; then
        print_success "Redis is installed"
    else
        print_warning "Redis is not installed. Installing Redis is recommended for caching."
        print_status "On macOS: brew install redis"
        print_status "On Ubuntu: sudo apt-get install redis-server"
    fi
}

# Install dependencies
install_dependencies() {
    print_status "Installing project dependencies..."
    
    if command_exists npm; then
        npm install
        print_success "Root dependencies installed"
        
        # Install workspace dependencies
        print_status "Installing workspace dependencies..."
        npm run install:all
        print_success "All workspace dependencies installed"
    else
        print_error "npm is not found. Please install Node.js and npm"
        exit 1
    fi
}

# Setup database
setup_database() {
    print_status "Setting up database..."
    
    # Check if database exists
    DB_EXISTS=$(psql -U postgres -lqt | cut -d \| -f 1 | grep -qw silver_platform && echo "exists" || echo "not_exists")
    
    if [ "$DB_EXISTS" = "not_exists" ]; then
        print_status "Creating database 'silver_platform'..."
        createdb -U postgres silver_platform || {
            print_error "Failed to create database. Make sure PostgreSQL is running and you have proper permissions."
            exit 1
        }
        print_success "Database created successfully"
    else
        print_success "Database 'silver_platform' already exists"
    fi
    
    # Run database schema
    print_status "Applying database schema..."
    if [ -f "backend/src/config/schema.sql" ]; then
        psql -U postgres -d silver_platform -f backend/src/config/schema.sql || {
            print_error "Failed to apply database schema"
            exit 1
        }
        print_success "Database schema applied successfully"
    else
        print_warning "Database schema file not found. You may need to run it manually later."
    fi
}

# Setup environment files
setup_environment() {
    print_status "Setting up environment configuration..."
    
    # Backend environment
    if [ ! -f "backend/.env" ]; then
        if [ -f "backend/env.example" ]; then
            cp backend/env.example backend/.env
            print_success "Backend environment file created from example"
            print_warning "Please update backend/.env with your actual configuration values"
        else
            print_error "Backend environment example file not found"
        fi
    else
        print_success "Backend environment file already exists"
    fi
}

# Build projects
build_projects() {
    print_status "Building projects..."
    
    # Build backend
    print_status "Building backend..."
    (cd backend && npm run build) || {
        print_error "Backend build failed"
        exit 1
    }
    print_success "Backend built successfully"
    
    # Build frontend
    print_status "Building frontend..."
    (cd frontend && npm run build) || {
        print_error "Frontend build failed"
        exit 1
    }
    print_success "Frontend built successfully"
}

# Start services
start_services() {
    print_status "Starting development servers..."
    
    print_status "Starting backend server..."
    (cd backend && npm run dev > ../backend.log 2>&1 &)
    BACKEND_PID=$!
    echo $BACKEND_PID > backend.pid
    
    sleep 3
    
    print_status "Starting frontend server..."
    (cd frontend && npm run dev > ../frontend.log 2>&1 &)
    FRONTEND_PID=$!
    echo $FRONTEND_PID > frontend.pid
    
    sleep 5
    
    print_success "Development servers started!"
    print_status "Backend: http://localhost:5000"
    print_status "Frontend: http://localhost:3000"
    print_status "Health check: http://localhost:5000/health"
    
    print_status "Process IDs saved to backend.pid and frontend.pid"
    print_status "To stop servers: ./scripts/stop.sh"
    print_status "To view logs: tail -f backend.log frontend.log"
}

# Create stop script
create_stop_script() {
    mkdir -p scripts
    
    cat > scripts/stop.sh << 'EOF'
#!/bin/bash

print_status() {
    echo -e "\033[0;34m[INFO]\033[0m $1"
}

print_success() {
    echo -e "\033[0;32m[SUCCESS]\033[0m $1"
}

print_status "Stopping Silver Platform services..."

if [ -f "backend.pid" ]; then
    BACKEND_PID=$(cat backend.pid)
    if kill -0 $BACKEND_PID 2>/dev/null; then
        kill $BACKEND_PID
        print_success "Backend server stopped (PID: $BACKEND_PID)"
    fi
    rm -f backend.pid
fi

if [ -f "frontend.pid" ]; then
    FRONTEND_PID=$(cat frontend.pid)
    if kill -0 $FRONTEND_PID 2>/dev/null; then
        kill $FRONTEND_PID
        print_success "Frontend server stopped (PID: $FRONTEND_PID)"
    fi
    rm -f frontend.pid
fi

print_success "All services stopped"
EOF

    chmod +x scripts/stop.sh
    print_success "Stop script created at scripts/stop.sh"
}

# Main setup function
main() {
    print_header
    
    print_status "Starting Silver Platform setup..."
    
    # Check prerequisites
    print_status "Checking prerequisites..."
    check_node_version
    check_postgresql
    check_redis
    
    # Setup
    install_dependencies
    setup_environment
    setup_database
    build_projects
    create_stop_script
    
    print_success "\n🎉 Silver Platform setup completed successfully!"
    print_status "\nNext steps:"
    print_status "1. Update backend/.env with your configuration"
    print_status "2. Start development servers: ./setup.sh --start"
    print_status "3. Visit http://localhost:3000 to see the application"
    print_status "\nFor production deployment, see README.md"
}

# Handle command line arguments
case "${1:-}" in
    --start)
        start_services
        ;;
    --stop)
        bash scripts/stop.sh
        ;;
    *)
        main
        ;;
esac
