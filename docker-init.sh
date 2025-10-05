#!/bin/bash
set -e

echo "=========================================="
echo "Web Scraping Platform - Docker Setup"
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env exists in backend
if [ ! -f web/backend/.env ]; then
    echo -e "${YELLOW}Creating backend .env file...${NC}"
    cp web/backend/.env.example web/backend/.env
    echo -e "${GREEN}✓ Backend .env created${NC}"
else
    echo -e "${GREEN}✓ Backend .env already exists${NC}"
fi

# Check if .env exists in frontend
if [ ! -f web/frontend/.env.local ]; then
    echo -e "${YELLOW}Creating frontend .env.local file...${NC}"
    cat > web/frontend/.env.local << 'EOF'
NEXT_PUBLIC_API_URL=http://localhost/api/v1
EOF
    echo -e "${GREEN}✓ Frontend .env.local created${NC}"
else
    echo -e "${GREEN}✓ Frontend .env.local already exists${NC}"
fi

# Check if root .env exists for docker-compose
if [ ! -f .env ]; then
    echo -e "${YELLOW}Creating root .env file for Docker Compose...${NC}"
    cat > .env << 'EOF'
# Database Configuration
DB_ROOT_PASSWORD=root_password
DB_DATABASE=scraping_db
DB_USERNAME=scraping_user
DB_PASSWORD=scraping_pass
DB_PORT=3306

# Redis Configuration
REDIS_PORT=6379

# Application Configuration
APP_ENV=production
APP_DEBUG=false
APP_URL=http://localhost

# Ports Configuration
HTTP_PORT=80
HTTPS_PORT=443
FRONTEND_PORT=3000
GOLANG_PORT=8080

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost/api/v1
EOF
    echo -e "${GREEN}✓ Root .env created${NC}"
else
    echo -e "${GREEN}✓ Root .env already exists${NC}"
fi

echo ""
echo "=========================================="
echo "Building and starting containers..."
echo "=========================================="
echo ""

# Build and start containers
docker-compose up --build -d

echo ""
echo "=========================================="
echo "Waiting for services to be healthy..."
echo "=========================================="
echo ""

# Wait for services to be healthy
echo "Waiting for MySQL..."
until docker-compose exec -T mysql mysqladmin ping -h localhost --silent 2>/dev/null; do
    echo -n "."
    sleep 2
done
echo -e "${GREEN}✓ MySQL is ready${NC}"

echo "Waiting for Redis..."
until docker-compose exec -T redis redis-cli ping 2>/dev/null | grep -q PONG; do
    echo -n "."
    sleep 1
done
echo -e "${GREEN}✓ Redis is ready${NC}"

echo "Waiting for Golang service..."
until curl -sf http://localhost:8080/health > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo -e "${GREEN}✓ Golang service is ready${NC}"

echo ""
echo "=========================================="
echo "Setup Complete!"
echo "=========================================="
echo ""
echo -e "${GREEN}All services are running!${NC}"
echo ""
echo "Access your application:"
echo "  Frontend:       http://localhost"
echo "  Backend API:    http://localhost/api"
echo "  Golang Service: http://localhost:8080"
echo ""
echo "Useful commands:"
echo "  View logs:        docker-compose logs -f"
echo "  Stop services:    docker-compose down"
echo "  Restart services: docker-compose restart"
echo "  Backend shell:    docker-compose exec backend bash"
echo ""
echo -e "${YELLOW}Note: Backend migrations will run automatically on first start${NC}"
echo ""
