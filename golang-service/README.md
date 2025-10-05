# 🔄 User-Agent Rotation Microservice

A lightweight Golang microservice that provides random user-agent rotation for web scraping.

## 🚀 Features

- ✅ Random user-agent rotation
- ✅ Desktop-specific user-agents
- ✅ Mobile-specific user-agents
- ✅ 24 different user-agent strings
- ✅ CORS enabled
- ✅ Health check endpoint
- ✅ Docker support
- ✅ Logging middleware

## 📡 API Endpoints

### Health Check
```bash
GET /health
```

**Response:**
```json
{
  "status": "ok",
  "service": "user-agent-rotation",
  "timestamp": "2025-10-03T10:00:00+03:00",
  "version": "1.0.0"
}
```

### Get Random User-Agent
```bash
GET /user-agent
```

**Response:**
```json
{
  "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36...",
  "type": "random"
}
```

### Get Desktop User-Agent
```bash
GET /user-agent/desktop
```

**Response:**
```json
{
  "user_agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36...",
  "type": "desktop"
}
```

### Get Mobile User-Agent
```bash
GET /user-agent/mobile
```

**Response:**
```json
{
  "user_agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15...",
  "type": "mobile"
}
```

## 🛠️ Running Locally

### Prerequisites
- Go 1.21 or higher

### Run
```bash
# Navigate to the service directory
cd golang-service

# Download dependencies
go mod download

# Run the service
go run main.go
```

The service will start on `http://localhost:8080`

### Test
```bash
# Health check
curl http://localhost:8080/health

# Get random user-agent
curl http://localhost:8080/user-agent

# Get desktop user-agent
curl http://localhost:8080/user-agent/desktop

# Get mobile user-agent
curl http://localhost:8080/user-agent/mobile
```

## 🐳 Running with Docker

### Build
```bash
docker build -t user-agent-service .
```

### Run
```bash
docker run -p 8080:8080 user-agent-service
```

### Run with custom port
```bash
docker run -p 9000:9000 -e PORT=9000 user-agent-service
```

## 🏗️ Project Structure

```
golang-service/
├── main.go                 # HTTP server & middleware
├── handlers/
│   └── useragent.go       # HTTP handlers
├── services/
│   └── rotation.go        # User-agent rotation logic
├── go.mod                 # Go module file
├── Dockerfile             # Docker configuration
└── README.md              # This file
```

## 🔧 Configuration

### Environment Variables

- `PORT` - Server port (default: 8080)

### Timeouts

- **Read Timeout:** 10 seconds
- **Write Timeout:** 10 seconds
- **Idle Timeout:** 60 seconds

## 📊 User-Agent Pool

The service includes **24 user-agent strings**:

- **19 Desktop User-Agents:**
  - Chrome (Windows, macOS, Linux)
  - Firefox (Windows, macOS, Linux)
  - Safari (macOS)
  - Edge (Windows)

- **5 Mobile User-Agents:**
  - Safari (iPhone, iPad)
  - Chrome (Android)

## 🔒 Security Features

- ✅ CORS enabled for cross-origin requests
- ✅ Request timeout protection
- ✅ Logging middleware for monitoring
- ✅ Health check for container orchestration

## 📈 Performance

- **Lightweight:** ~10MB Docker image (Alpine-based)
- **Fast:** < 1ms response time
- **Concurrent:** Handles multiple requests simultaneously
- **Memory:** Minimal memory footprint

## 🧪 Testing

```bash
# Run Go tests (if tests are added)
go test ./...

# Benchmark
go test -bench=. ./...
```

## 📝 Logging

The service logs all incoming requests:

```
2025/10/03 10:00:00 🚀 Golang User-Agent Rotation Service starting on port 8080
2025/10/03 10:00:00 📍 Endpoints:
2025/10/03 10:00:00    - GET /health
2025/10/03 10:00:00    - GET /user-agent
2025/10/03 10:00:00    - GET /user-agent/desktop
2025/10/03 10:00:00    - GET /user-agent/mobile
127.0.0.1:12345 GET /user-agent 245.123µs
```

## 🔗 Integration with Laravel

In your Laravel `.env`:
```env
GOLANG_SERVICE_URL=http://localhost:8080
```

The Laravel `ProxyService` will automatically use this microservice for user-agent rotation.

## 🚀 Deployment

### Docker Compose
Already configured in the main `docker-compose.yml` file.

### Kubernetes
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: user-agent-service
spec:
  replicas: 2
  selector:
    matchLabels:
      app: user-agent-service
  template:
    metadata:
      labels:
        app: user-agent-service
    spec:
      containers:
      - name: user-agent-service
        image: user-agent-service:latest
        ports:
        - containerPort: 8080
        env:
        - name: PORT
          value: "8080"
        livenessProbe:
          httpGet:
            path: /health
            port: 8080
          initialDelaySeconds: 5
          periodSeconds: 10
```

## 📄 License

Part of the Enterprise Web Scraping Platform project.

## 🤝 Contributing

This microservice is part of a larger scraping platform. See the main project README for contribution guidelines.
