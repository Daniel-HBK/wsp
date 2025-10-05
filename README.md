# 🕷️ Web Scraping Platform (WSP)

**A modern, scalable web scraping platform built with Laravel, Next.js, and Go**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Docker](https://img.shields.io/badge/docker-ready-brightgreen.svg)](docker-compose.yml)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [Development](#development)
- [Testing](#testing)
- [Production Deployment](#production-deployment)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)

---

## 🎯 Overview

The Web Scraping Platform is a comprehensive solution for managing and executing web scraping tasks at scale. It provides a modern web interface for creating scraping tasks, monitoring progress in real-time, and managing scraped products.

### Key Capabilities

- **Multi-URL Scraping**: Process single URLs, bulk URLs, or upload files
- **Real-time Progress Tracking**: Monitor tasks with live updates
- **Product Management**: Store, validate, and manage scraped product data
- **Queue-based Processing**: Scalable task processing with Redis queues
- **API-first Design**: RESTful API for integration with other systems
- **Modern UI**: Built with Next.js, React Query, and TailwindCSS

---

## ✨ Features

### Frontend (Next.js)

- 📊 **Dashboard**: Real-time statistics and task overview
- ➕ **Task Creation**: Single URL, bulk URLs, or file upload
- ✅ **Task Management**: Filter, search, and monitor tasks
- 📦 **Product Browser**: View and manage scraped products
- 🔄 **Real-time Updates**: Automatic polling for task progress
- 📱 **Responsive Design**: Mobile-first design approach

### Backend (Laravel)

- 🔐 **RESTful API**: Complete API for all operations
- 📝 **Task Management**: Create, track, and manage scraping tasks
- 🗄️ **Product Storage**: Structured product data with validation
- ⚡ **Queue Processing**: Background job processing with Redis
- 🔍 **Filtering & Search**: Advanced query capabilities
- 📊 **Statistics**: Real-time statistics and reporting

### Chrome Extension

- 🕷️ **Browser Integration**: Extract data directly from any webpage
- 📥 **Quick Extraction**: One-click product data extraction
- 🚀 **URL Submission**: Send URLs to scraping queue instantly
- 📊 **Task Monitoring**: View recent tasks from browser toolbar
- 🔔 **Notifications**: Real-time alerts for task completion
- ⚡ **Context Menu**: Right-click shortcuts for quick actions
- 📖 **Full Docs**: See `chrome-extension/` for details

### Infrastructure

- 🐳 **Docker**: Fully containerized with Docker Compose
- 🔄 **Auto-scaling**: Queue workers for parallel processing
- 📈 **Load Balancing**: Nginx reverse proxy
- 💾 **Data Persistence**: MySQL for data, Redis for cache/queues
- 🚀 **Production Ready**: Optimized builds and configurations

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                        Nginx                             │
│                    (Reverse Proxy)                       │
└───────────────┬─────────────────────┬───────────────────┘
                │                     │
    ┌───────────▼──────────┐ ┌───────▼──────────┐
    │   Next.js Frontend   │ │  Laravel Backend  │
    │     (Port 3000)      │ │   (PHP-FPM 9000)  │
    └──────────────────────┘ └───────┬───────────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
            ┌───────▼────────┐ ┌─────▼──────┐ ┌──────▼──────┐
            │  MySQL 8.0     │ │  Redis 7   │ │   Golang    │
            │  (Database)    │ │  (Queue)   │ │  (Service)  │
            └────────────────┘ └────────────┘ └─────────────┘
                    │                 │
            ┌───────▼─────────────────▼──────┐
            │     Queue Workers               │
            │  (Background Processing)        │
            └─────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Frontend

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **UI Library**: [React 18](https://react.dev/)
- **Styling**: [TailwindCSS 3](https://tailwindcss.com/)
- **Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Data Fetching**: [React Query](https://tanstack.com/query)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Icons**: [Lucide React](https://lucide.dev/)

### Backend

- **Framework**: [Laravel 10](https://laravel.com/)
- **PHP**: 8.2+
- **Database**: [MySQL 8.0](https://www.mysql.com/)
- **Cache/Queue**: [Redis 7](https://redis.io/)
- **Queue Workers**: Laravel Queue

### Services

- **User-Agent Service**: [Go 1.21](https://go.dev/)
- **Web Server**: [Nginx](https://nginx.org/)
- **Containerization**: [Docker](https://www.docker.com/) & Docker Compose

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Docker**: >= 20.10 ([Install Docker](https://docs.docker.com/get-docker/))
- **Docker Compose**: >= 2.0 ([Install Compose](https://docs.docker.com/compose/install/))
- **Git**: For cloning the repository

---

## 🚀 Quick Start

### TL;DR - Get Started in 2 Minutes

```bash
# 1. Clone and navigate
git clone https://github.com/daniel-hbk/wss.git
cd wss

# 2. Start everything
docker-compose up --build -d

# 3. Wait ~60 seconds, then access:
# - Frontend: http://localhost:3000
# - Backend API: http://localhost:8000/api/v1
```

### Detailed Setup

### 1. Clone the Repository

```bash
git clone [<repository-url>](https://github.com/daniel-hbk/wss.git)
cd wss
```

### 2. Initialize Environment (Automated)

```bash
# Run initialization script (creates .env files automatically)
./docker-init.sh

# OR manually copy environment files
cp web/backend/.env.example web/backend/.env
cp web/frontend/.env.example web/frontend/.env.local
```

### 3. Start Services

```bash
# Build and start all services
docker-compose up --build -d

# Wait for services to be healthy (~60 seconds)
docker-compose ps
```

> **Note**: The backend automatically runs migrations on startup, so no manual initialization is needed!

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api/v1
- **Health Check**: http://localhost:8000/api/v1/health/services

---

## ⚙️ Configuration

### Environment Variables

Edit `.env` file to customize your setup:

#### Application

```env
APP_NAME="Web Scraping Platform"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost:8000
APP_VERSION=1.0.0

LOG_CHANNEL=stack
LOG_DEPRECATIONS_CHANNEL=null
LOG_LEVEL=debug

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=scraping_db
DB_USERNAME=root
DB_PASSWORD=

BROADCAST_DRIVER=log
CACHE_DRIVER=redis
FILESYSTEM_DISK=local
QUEUE_CONNECTION=redis
SESSION_DRIVER=file
SESSION_LIFETIME=120

MEMCACHED_HOST=127.0.0.1

REDIS_HOST=127.0.0.1
REDIS_PASSWORD=null
REDIS_PORT=6379

MAIL_MAILER=smtp
MAIL_HOST=mailpit
MAIL_PORT=1025
MAIL_USERNAME=null
MAIL_PASSWORD=null
MAIL_ENCRYPTION=null
MAIL_FROM_ADDRESS="hello@example.com"
MAIL_FROM_NAME="${APP_NAME}"

AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=
AWS_USE_PATH_STYLE_ENDPOINT=false

PUSHER_APP_ID=
PUSHER_APP_KEY=
PUSHER_APP_SECRET=
PUSHER_HOST=
PUSHER_PORT=443
PUSHER_SCHEME=https
PUSHER_APP_CLUSTER=mt1

VITE_APP_NAME="${APP_NAME}"
VITE_PUSHER_APP_KEY="${PUSHER_APP_KEY}"
VITE_PUSHER_HOST="${PUSHER_HOST}"
VITE_PUSHER_PORT="${PUSHER_PORT}"
VITE_PUSHER_SCHEME="${PUSHER_SCHEME}"
VITE_PUSHER_APP_CLUSTER="${PUSHER_APP_CLUSTER}"

# Golang Proxy Service
GOLANG_SERVICE_URL=http://localhost:8080


# Scraping Configuration
SCRAPING_MEMORY_LIMIT=256M
SCRAPING_MAX_HTML_SIZE_MB=2

# Scraping Configuration - Defaults
SCRAPING_TIMEOUT=30
SCRAPING_MAX_RETRIES=2
SCRAPING_RATE_LIMIT=10
SCRAPING_JOB_DELAY=2
SCRAPING_SAVE_HTML=false
SCRAPING_HTML_TTL=24
SCRAPING_USER_AGENT_ROTATION=true

# Scraping Configuration - Queue
SCRAPING_QUEUE_CONNECTION=redis
SCRAPING_QUEUE_NAME=scraping
SCRAPING_QUEUE_WORKERS=5
SCRAPING_QUEUE_TIMEOUT=60
SCRAPING_QUEUE_MAX_TRIES=3

# Scraping Configuration - Data Retention
SCRAPING_RETENTION_LOGS=30
SCRAPING_RETENTION_HTML=24
SCRAPING_RETENTION_ITEMS=90
SCRAPING_RETENTION_TASKS=180
SCRAPING_RETENTION_ANALYTICS=365

# Scraping Configuration - Rate Limiting
SCRAPING_MAX_CONCURRENT=50
SCRAPING_DEFAULT_DOMAIN_LIMIT=10
SCRAPING_ENFORCE_RATE_LIMIT=true

# Scraping Configuration - Timeouts
SCRAPING_HTTP_TIMEOUT=30
SCRAPING_JOB_TIMEOUT=60
SCRAPING_SOFT_TIMEOUT=3600
SCRAPING_HARD_TIMEOUT=7200

# Scraping Configuration - Notifications (future features)
SCRAPING_EMAIL_NOTIFICATIONS=true
SCRAPING_NOTIFY_COMPLETE=true
SCRAPING_NOTIFY_FAILED=true
SCRAPING_SLACK_NOTIFICATIONS=false
SLACK_WEBHOOK_URL=
SCRAPING_DISCORD_NOTIFICATIONS=false
DISCORD_WEBHOOK_URL=

# Scraping Configuration - Parsing
SCRAPING_MAX_HTML_SIZE_MB=2
SCRAPING_MEMORY_LIMIT=256M

# Scraping Configuration - Limits
SCRAPING_MAX_URLS=500
SCRAPING_MAX_FILE_SIZE=2
SCRAPING_ALLOWED_EXTENSIONS=txt,csv,json,xlsx

# Scraping Configuration - Monitoring & Logging
SCRAPING_DETAILED_LOGGING=true
SCRAPING_LOG_CHANNEL=stack
SCRAPING_TRACK_PERFORMANCE=true
SCRAPING_ENABLE_ANALYTICS=true
```

#### Database

```env
DB_CONNECTION=mysql
DB_HOST=mysql
DB_PORT=3306
DB_DATABASE=scraping_db
DB_USERNAME=scraping_user
DB_PASSWORD=scraping_pass
DB_ROOT_PASSWORD=root_password
```

#### Redis

```env
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=null
```

#### Services

```env
GOLANG_SERVICE_URL=http://golang-service:8080
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

#### Ports

```env
HTTP_PORT=80           # Main nginx port
HTTPS_PORT=443         # HTTPS port (configure SSL separately)
FRONTEND_PORT=3000     # Direct frontend access
DB_PORT=3306          # Database port
REDIS_PORT=6379       # Redis port
GOLANG_PORT=8080      # Golang service port
```

---

## 💻 Development

### Running Services Individually

#### Backend

```bash
cd web/backend

# Install dependencies
composer install

# Setup environment
cp .env.example .env
php artisan key:generate

# Run migrations (ensure MySQL is running)
php artisan migrate

# Start development server
php artisan serve
```

#### Queue Workers

```bash
cd web/backend

# Ensure MySQL connection is working first
php artisan migrate:status

# Start 5 queue workers (make sure MySQL is up and running)
./START_WORKERS.sh

# Or manually start a single worker
php artisan queue:work --queue=scraping --tries=3 --timeout=90 --sleep=1
```

#### Golang Service (User-Agent Rotation)

```bash
cd golang-service

# Run the service
go run main.go

# Service will start on port 8080
# Endpoints:
#   - GET /health
#   - GET /user-agent
#   - GET /user-agent/desktop
#   - GET /user-agent/mobile
```

#### Frontend

```bash
cd web/frontend

# Install dependencies
npm install

# Setup environment
cp .env.example .env.local

# Start development server
npm run dev
```

### Useful Docker Commands

```bash
# View logs
docker-compose logs -f [service-name]

# Restart a service
docker-compose restart [service-name]

# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Rebuild a service
docker-compose build [service-name]
docker-compose up -d [service-name]

# Execute commands in containers
docker exec -it wsp-backend bash
docker exec -it wsp-frontend sh
docker exec -it wsp-mysql mysql -u root -p
```

### Database Management

```bash
# Access MySQL
docker exec -it wsp-mysql mysql -u scraping_user -p scraping_db

# Backup database
docker exec wsp-mysql mysqldump -u root -p scraping_db > backup.sql

# Restore database
docker exec -i wsp-mysql mysql -u root -p scraping_db < backup.sql
```

### Queue Management

```bash
# Monitor queue workers
docker-compose logs -f queue-worker

# Restart queue workers
docker-compose restart queue-worker

# Scale queue workers (3 workers)
docker-compose up -d --scale queue-worker=3
```

### Scheduler Management

```bash
# Monitor scheduler
docker-compose logs -f scheduler

# Restart scheduler
docker-compose restart scheduler

# View scheduled tasks
docker exec -it wsp-scheduler php artisan schedule:list

# Test scheduler
docker exec -it wsp-scheduler php artisan schedule:run
```

### Backend Artisan Commands

#### Scraping Commands (Custom)

```bash
# Scrape a single URL
php artisan scrape:url <url>

# Check task status
php artisan scrape:status <task-id>

# Clean up old scraping data (based on retention policies)
php artisan scrape:cleanup

# Fix stuck processing items
php artisan scrape:cleanup-stuck

# Fix tasks stuck in running status
php artisan scraping:fix-stuck-tasks
```

#### Horizon Commands (Queue Management)

```bash
# Start Horizon
php artisan horizon

# Check Horizon status
php artisan horizon:status

# Pause/Continue Horizon
php artisan horizon:pause
php artisan horizon:continue

# List all supervisors
php artisan horizon:supervisors

# Terminate Horizon (will restart automatically in Docker)
php artisan horizon:terminate

# Clear queue metrics
php artisan horizon:clear-metrics

# Delete all jobs from a queue
php artisan horizon:clear {queue}
```

---

## 🧪 Testing

The project includes **70+ comprehensive tests** covering both frontend and backend functionality:

- **20 Backend Tests** (PHPUnit)
- **50+ Frontend Tests** (Jest + React Testing Library)

### Quick Test Commands

```bash
# Run all tests (backend + frontend)
./run-tests.sh

# Backend tests only
./run-tests.sh --backend

# Frontend tests only
./run-tests.sh --frontend

# With coverage reports
./run-tests.sh --coverage
```

### Backend Tests (PHPUnit)

```bash
cd web/backend

# Run all backend tests
php artisan test

# Run with coverage
php artisan test --coverage --min=70

# Run specific test suite
php artisan test --testsuite=Unit
php artisan test --testsuite=Feature
```

**Test Coverage:**

- ✅ 20 Test Cases across 4 test suites
  - ValidationService tests
  - Product Model tests
  - Product API tests
  - Product Resource tests
- ✅ Product Factory for test data generation

### Frontend Tests (Jest + React Testing Library)

```bash
cd web/frontend

# Install dependencies first
npm install

# Run all frontend tests
npm test

# Run in watch mode
npm run test:watch

# Run with coverage
npm run test:coverage
```

**Test Coverage:**

- ✅ 50+ Test Cases across 7 test suites
  - Component tests (Button, StatCard, Badge, ProductCard, LanguageSwitcher)
  - Utility function tests
  - i18n configuration tests
- ✅ Jest configured for Next.js with React Testing Library

---

## 🚀 Production Deployment

### 1. Prepare Environment

```bash
# Update .env for production
APP_ENV=production
APP_DEBUG=false

# Set strong passwords
DB_ROOT_PASSWORD=<strong-password>
DB_PASSWORD=<strong-password>
REDIS_PASSWORD=<strong-password>

# Update URLs
APP_URL=https://yourdomain.com
NEXT_PUBLIC_API_URL=https://yourdomain.com/api/v1
```

### 2. SSL/HTTPS Setup

```bash
# Create SSL directory
mkdir -p docker/nginx/ssl

# Copy SSL certificates
cp your-cert.crt docker/nginx/ssl/
cp your-key.key docker/nginx/ssl/

# Update nginx configuration
# Edit docker/nginx/conf.d/default.conf
```

### 3. Build and Deploy

```bash
# Build images
docker-compose build --no-cache

# Start services
docker-compose up -d

# Initialize backend
docker exec -it wsp-backend bash
php artisan key:generate
php artisan migrate --force
php artisan optimize
exit
```

### 4. Post-Deployment

```bash
# Verify all services are running
docker-compose ps

# Check logs
docker-compose logs

# Test endpoints
curl http://localhost/api/v1/health
curl http://localhost
```

---

## 📚 API Documentation

### Base URL

```
http://localhost:8000/api/v1
```

### Endpoints

#### Tasks

- `GET /tasks` - List all tasks
- `POST /tasks` - Create new task
- `GET /tasks/{id}` - Get task details
- `PUT /tasks/{id}` - Update task
- `DELETE /tasks/{id}` - Delete task
- `POST /tasks/{id}/retry` - Retry failed items

#### Products

- `GET /products` - List all products
- `GET /products/{id}` - Get product details
- `GET /products/stats` - Get product statistics

#### Statistics

- `GET /stats` - Get overall statistics
- `GET /stats/tasks` - Get task statistics
- `GET /stats/products` - Get product statistics

### Example: Create Task

```bash
curl -X POST http://localhost:8000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "type": "single",
    "urls": ["https://example.com/product/123"],
    "options": {
      "timeout": 30,
      "rate_limit": 10
    }
  }'
```

---

## 📁 Project Structure

```
/
├── docker/                      # Docker configurations
│   ├── backend/
│   │   └── Dockerfile          # Laravel backend image
│   ├── frontend/
│   │   └── Dockerfile          # Next.js frontend image
│   ├── mysql/
│   │   └── init.sql            # Database initialization
│   └── nginx/
│       ├── nginx.conf          # Main nginx config
│       └── conf.d/
│           └── default.conf    # Site configuration
├── golang-service/             # Go user-agent service
│   ├── main.go
│   ├── Dockerfile
│   └── handlers/
├── web/
│   ├── backend/                # Laravel API
│   │   ├── app/
│   │   ├── database/
│   │   ├── routes/
│   │   └── composer.json
│   └── frontend/               # Next.js UI
│       ├── app/                # App router pages
│       ├── components/         # React components
│       ├── lib/                # Utilities
│       └── package.json
├── docker-compose.yml          # Service orchestration
└── README.md                  # This file
```

---

## 🔧 Troubleshooting

### Services Won't Start

```bash
# Check Docker daemon
docker info

# Check port conflicts
lsof -i :80,3000,3306,6379,8000,8080

# View service logs
docker-compose logs
```

### Database Connection Failed

```bash
# Verify MySQL is running
docker-compose ps mysql

# Check MySQL logs
docker-compose logs mysql

# Test connection
docker exec -it wsp-mysql mysql -u scraping_user -p
```

### Frontend Can't Connect to Backend

```bash
# Verify backend is running
docker-compose ps backend

# Check backend logs
docker-compose logs backend

# Test API endpoint
curl http://localhost:8000/api/v1/health

# Verify environment variable
docker exec wsp-frontend printenv NEXT_PUBLIC_API_URL
```

### Queue Jobs Not Processing

```bash
# Check queue worker
docker-compose ps queue-worker

# View queue logs
docker-compose logs queue-worker

# Restart queue worker
docker-compose restart queue-worker

# Check Redis
docker exec -it wsp-redis redis-cli PING
```

### Permission Issues

```bash
# Fix Laravel storage permissions
docker exec -it wsp-backend chmod -R 775 storage bootstrap/cache
docker exec -it wsp-backend chown -R www-data:www-data storage bootstrap/cache
```

---

## 🧪 Testing

### Backend Tests

```bash
docker exec -it wsp-backend bash
php artisan test
```

### Frontend Tests

```bash
docker exec -it wsp-frontend sh
npm run test
```

---

## 📊 Monitoring

### View Service Status

```bash
docker-compose ps
```

### Monitor Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend

# Last 100 lines
docker-compose logs --tail=100 backend
```

### Resource Usage

```bash
docker stats
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 👥 Authors

**Daniel Youssef**  
Cairo, Egypt

---

## 🙏 Acknowledgments

- Laravel Framework
- Next.js Team
- Docker Community
- All open-source contributors

---

## 📞 Support

For issues and questions:

- 🐛 Issues: [GitHub Issues](https://github.com/daniel-hbk/wsp/issues)
