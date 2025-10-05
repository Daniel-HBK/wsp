#!/bin/bash

# Web Scraping System - Test Runner Script
# This script runs all tests for both frontend and backend

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  Web Scraping System - Test Suite Runner  ║${NC}"
echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
echo ""

# Function to print section header
print_header() {
    echo -e "\n${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${YELLOW} $1${NC}"
    echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"
}

# Parse command line arguments
BACKEND_ONLY=false
FRONTEND_ONLY=false
COVERAGE=false
VERBOSE=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --backend|-b)
            BACKEND_ONLY=true
            shift
            ;;
        --frontend|-f)
            FRONTEND_ONLY=true
            shift
            ;;
        --coverage|-c)
            COVERAGE=true
            shift
            ;;
        --verbose|-v)
            VERBOSE=true
            shift
            ;;
        --help|-h)
            echo "Usage: ./run-tests.sh [OPTIONS]"
            echo ""
            echo "Options:"
            echo "  -b, --backend      Run only backend tests"
            echo "  -f, --frontend     Run only frontend tests"
            echo "  -c, --coverage     Run tests with coverage reports"
            echo "  -v, --verbose      Verbose output"
            echo "  -h, --help         Show this help message"
            echo ""
            echo "Examples:"
            echo "  ./run-tests.sh              # Run all tests"
            echo "  ./run-tests.sh --backend    # Run backend tests only"
            echo "  ./run-tests.sh --coverage   # Run all tests with coverage"
            exit 0
            ;;
        *)
            echo -e "${RED}Unknown option: $1${NC}"
            echo "Use --help for usage information"
            exit 1
            ;;
    esac
done

# Backend Tests
if [ "$FRONTEND_ONLY" = false ]; then
    print_header "🔧 Running Backend Tests (PHPUnit)"
    
    cd web/backend
    
    if [ ! -d "vendor" ]; then
        echo -e "${YELLOW}Installing backend dependencies...${NC}"
        composer install --no-interaction
    fi
    
    if [ "$COVERAGE" = true ]; then
        echo -e "${BLUE}Running with coverage report...${NC}"
        php artisan test --coverage --min=70
    elif [ "$VERBOSE" = true ]; then
        php artisan test -v
    else
        php artisan test
    fi
    
    BACKEND_EXIT_CODE=$?
    
    if [ $BACKEND_EXIT_CODE -eq 0 ]; then
        echo -e "\n${GREEN}✓ Backend tests passed!${NC}"
    else
        echo -e "\n${RED}✗ Backend tests failed!${NC}"
    fi
    
    cd ../..
fi

# Frontend Tests
if [ "$BACKEND_ONLY" = false ]; then
    print_header "⚛️  Running Frontend Tests (Jest)"
    
    cd web/frontend
    
    if [ ! -d "node_modules" ]; then
        echo -e "${YELLOW}Installing frontend dependencies...${NC}"
        npm install
    fi
    
    if [ "$COVERAGE" = true ]; then
        echo -e "${BLUE}Running with coverage report...${NC}"
        npm run test:coverage
    else
        npm test -- --passWithNoTests
    fi
    
    FRONTEND_EXIT_CODE=$?
    
    if [ $FRONTEND_EXIT_CODE -eq 0 ]; then
        echo -e "\n${GREEN}✓ Frontend tests passed!${NC}"
    else
        echo -e "\n${RED}✗ Frontend tests failed!${NC}"
    fi
    
    cd ../..
fi

# Summary
echo ""
print_header "📊 Test Summary"

if [ "$FRONTEND_ONLY" = false ]; then
    if [ $BACKEND_EXIT_CODE -eq 0 ]; then
        echo -e "${GREEN}✓ Backend:  PASSED${NC}"
    else
        echo -e "${RED}✗ Backend:  FAILED${NC}"
    fi
fi

if [ "$BACKEND_ONLY" = false ]; then
    if [ $FRONTEND_EXIT_CODE -eq 0 ]; then
        echo -e "${GREEN}✓ Frontend: PASSED${NC}"
    else
        echo -e "${RED}✗ Frontend: FAILED${NC}"
    fi
fi

echo ""

# Exit with error if any tests failed
if [ "$FRONTEND_ONLY" = false ] && [ $BACKEND_EXIT_CODE -ne 0 ]; then
    exit $BACKEND_EXIT_CODE
fi

if [ "$BACKEND_ONLY" = false ] && [ $FRONTEND_EXIT_CODE -ne 0 ]; then
    exit $FRONTEND_EXIT_CODE
fi

echo -e "${GREEN}╔════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║      All Tests Passed Successfully! 🎉     ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════╝${NC}"
echo ""
