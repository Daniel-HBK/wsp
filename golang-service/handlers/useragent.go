package handlers

import (
	"encoding/json"
	"net/http"

	"golang-service/services"
)

// UserAgentResponse represents the JSON response structure
type UserAgentResponse struct {
	UserAgent string `json:"user_agent"`
	Type      string `json:"type,omitempty"`
}

// ErrorResponse represents an error response
type ErrorResponse struct {
	Error   string `json:"error"`
	Message string `json:"message"`
}

// GetUserAgent returns a random user-agent (desktop or mobile)
func GetUserAgent(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		respondWithError(w, http.StatusMethodNotAllowed, "Method not allowed")
		return
	}

	userAgent := services.GetRandomUserAgent()

	response := UserAgentResponse{
		UserAgent: userAgent,
		Type:      "random",
	}

	respondWithJSON(w, http.StatusOK, response)
}

// GetDesktopUserAgent returns a random desktop user-agent
func GetDesktopUserAgent(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		respondWithError(w, http.StatusMethodNotAllowed, "Method not allowed")
		return
	}

	userAgent := services.GetRandomDesktopUserAgent()

	response := UserAgentResponse{
		UserAgent: userAgent,
		Type:      "desktop",
	}

	respondWithJSON(w, http.StatusOK, response)
}

// GetMobileUserAgent returns a random mobile user-agent
func GetMobileUserAgent(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		respondWithError(w, http.StatusMethodNotAllowed, "Method not allowed")
		return
	}

	userAgent := services.GetRandomMobileUserAgent()

	response := UserAgentResponse{
		UserAgent: userAgent,
		Type:      "mobile",
	}

	respondWithJSON(w, http.StatusOK, response)
}

// respondWithJSON writes a JSON response
func respondWithJSON(w http.ResponseWriter, statusCode int, data interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(statusCode)
	json.NewEncoder(w).Encode(data)
}

// respondWithError writes an error response
func respondWithError(w http.ResponseWriter, statusCode int, message string) {
	respondWithJSON(w, statusCode, ErrorResponse{
		Error:   http.StatusText(statusCode),
		Message: message,
	})
}
