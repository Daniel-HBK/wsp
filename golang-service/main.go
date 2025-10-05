package main

import (
	"encoding/json"
	"log"
	"net/http"
	"os"
	"time"

	"golang-service/handlers"
)

func main() {
	// Get port from environment variable or use default
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	// Create HTTP server mux
	mux := http.NewServeMux()

	// Health check endpoint
	mux.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)

		response := map[string]interface{}{
			"status":    "ok",
			"service":   "user-agent-rotation",
			"timestamp": time.Now().Format(time.RFC3339),
			"version":   "1.0.0",
		}

		json.NewEncoder(w).Encode(response)
	})

	// User-agent endpoints
	mux.HandleFunc("/user-agent", handlers.GetUserAgent)
	mux.HandleFunc("/user-agent/desktop", handlers.GetDesktopUserAgent)
	mux.HandleFunc("/user-agent/mobile", handlers.GetMobileUserAgent)

	// Add CORS middleware
	handler := enableCORS(mux)

	// Add logging middleware
	handler = loggingMiddleware(handler)

	// Create server
	server := &http.Server{
		Addr:         ":" + port,
		Handler:      handler,
		ReadTimeout:  10 * time.Second,
		WriteTimeout: 10 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	log.Printf("🚀 Golang User-Agent Rotation Service starting on port %s", port)
	log.Printf("📍 Endpoints:")
	log.Printf("   - GET /health")
	log.Printf("   - GET /user-agent")
	log.Printf("   - GET /user-agent/desktop")
	log.Printf("   - GET /user-agent/mobile")

	if err := server.ListenAndServe(); err != nil {
		log.Fatal(err)
	}
}

// enableCORS adds CORS headers to allow cross-origin requests
func enableCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")

		// Handle preflight requests
		if r.Method == "OPTIONS" {
			w.WriteHeader(http.StatusOK)
			return
		}

		next.ServeHTTP(w, r)
	})
}

// loggingMiddleware logs all incoming requests
func loggingMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()

		// Call the next handler
		next.ServeHTTP(w, r)

		// Log the request
		log.Printf(
			"%s %s %s %v",
			r.RemoteAddr,
			r.Method,
			r.URL.Path,
			time.Since(start),
		)
	})
}
