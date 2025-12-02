.PHONY: help info run clean docker-build docker-run docker-stop serve all

# Default target - show help when just running 'make'
.DEFAULT_GOAL := help

# Variables
PROJECT_NAME := fabric-starterkit-empty
DOCKER_IMAGE := fabric-starterkit-empty
DOCKER_TAG ?= latest
PORT := 5005

# Default target
help:
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo "                  Fabric Empty Starter Kit - Build Automation"
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo "Available targets:"
	@echo "  make help             - Show this help message"
	@echo "  make info             - Show detailed command information"
	@echo "  make run              - Run the application locally (Python HTTP server)"
	@echo "  make serve            - Run the application locally (alias for run)"
	@echo "  make clean            - Clean temporary files"
	@echo "  make docker-build     - Build Docker image"
	@echo "  make docker-run       - Run Docker container"
	@echo "  make docker-stop      - Stop running Docker containers"
	@echo ""
	@echo "Environment variables:"
	@echo "  DOCKER_TAG=$(DOCKER_TAG)"
	@echo "  PORT=$(PORT)"
	@echo ""
	@echo "For detailed information: make info"

# Detailed information
info:
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo "           Fabric Empty Starter Kit - Detailed Command Information"
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo ""
	@echo "🚀 RUN COMMANDS"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@echo "  make run"
	@echo "    Runs a simple HTTP server to serve static files"
	@echo "    Requires: Python 3"
	@echo "    URL: http://localhost:$(PORT)"
	@echo "    Stop: Ctrl+C"
	@echo ""
	@echo "  make serve"
	@echo "    Alias for 'make run'"
	@echo ""
	@echo "🐳 DOCKER COMMANDS"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@echo "  make docker-build"
	@echo "    Builds Docker image using nginx"
	@echo "    Requires: Docker"
	@echo "    Output: Docker image '$(DOCKER_IMAGE):$(DOCKER_TAG)'"
	@echo "    Time: ~10-30 seconds"
	@echo ""
	@echo "  make docker-run"
	@echo "    Runs the application in a Docker container"
	@echo "    Requires: Docker, make docker-build"
	@echo "    URL: http://localhost:$(PORT)"
	@echo "    Stop: Ctrl+C or 'make docker-stop'"
	@echo ""
	@echo "  make docker-stop"
	@echo "    Stops running Docker containers"
	@echo "    Requires: Docker"
	@echo ""
	@echo "🧹 CLEANUP COMMANDS"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@echo "  make clean"
	@echo "    Removes temporary files and cache"
	@echo ""
	@echo "📚 COMMON WORKFLOWS"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@echo "  Local development:"
	@echo "    make run"
	@echo ""
	@echo "  Docker deployment:"
	@echo "    make docker-build && make docker-run"
	@echo ""
	@echo "  Clean rebuild:"
	@echo "    make clean && make docker-build"
	@echo ""
	@echo "📊 CURRENT CONFIGURATION"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@if command -v python3 >/dev/null 2>&1; then \
		echo "  Python: Installed"; \
		python3 --version | sed 's/^/    Version: /'; \
	else \
		echo "  Python: Not found (optional for 'make run')"; \
	fi
	@if command -v docker >/dev/null 2>&1; then \
		echo "  Docker: Installed"; \
		docker --version | sed 's/^/    /'; \
	else \
		echo "  Docker: Not found"; \
	fi
	@echo ""
	@echo "📁 PROJECT STRUCTURE"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@echo "  public/           - Static HTML, CSS, and assets"
	@echo "  config/           - Configuration files (nginx.conf)"
	@echo "  scripts/          - Helper scripts"
	@echo "  deploy/           - Kubernetes deployment manifests"
	@echo "  Dockerfile        - Docker container definition"
	@echo ""
	@echo "🔗 USEFUL URLS (when running)"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@echo "  Homepage:         http://localhost:$(PORT)"
	@echo "  Documentation:    See README.md"
	@echo ""
	@echo "═══════════════════════════════════════════════════════════════════════════════"

run:
	@if command -v python3 >/dev/null 2>&1; then \
		echo ""; \
		echo "🚀 EY Fabric Empty Starter Kit"; \
		echo "================================"; \
		echo "Preparing files..."; \
		cp README.md public/README.md 2>/dev/null || true; \
		echo "Starting HTTP server on port $(PORT)..."; \
		echo "📍 Running on: http://localhost:$(PORT)"; \
		echo "Stop with: Ctrl+C"; \
		echo "================================"; \
		echo ""; \
		cd public && python3 -m http.server $(PORT); \
	else \
		echo "❌ Error: Python 3 not found"; \
		echo ""; \
		echo "Please install Python 3:"; \
		echo "  macOS:   brew install python3"; \
		echo "  Linux:   apt-get install python3"; \
		echo ""; \
		echo "Or use Docker instead:"; \
		echo "  make docker-build && make docker-run"; \
		exit 1; \
	fi

serve: run

clean:
	@echo "Cleaning temporary files..."
	@find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	@find . -type f -name ".DS_Store" -delete 2>/dev/null || true
	@find . -type f -name "*.pyc" -delete 2>/dev/null || true
	@rm -f public/README.md 2>/dev/null || true
	@echo "✅ Cleanup complete"

docker-build:
	@echo "Building Docker image: $(DOCKER_IMAGE):$(DOCKER_TAG)"
	@docker build -t $(DOCKER_IMAGE):$(DOCKER_TAG) .
	@echo "✅ Docker image built successfully"
	@echo ""
	@echo "To run the image:"
	@echo "  make docker-run"

docker-run:
	@echo "Running Docker container: $(DOCKER_IMAGE)"
	@echo "URL: http://localhost:$(PORT)"
	@echo "Stop with: Ctrl+C or 'make docker-stop'"
	@echo ""
	@docker run -d -p $(PORT):8080 --name $(DOCKER_IMAGE) $(DOCKER_IMAGE):$(DOCKER_TAG)
	@echo "✅ Container started"
	@echo ""
	@echo "View logs with: docker logs -f $(DOCKER_IMAGE)"

docker-stop:
	@echo "Stopping Docker container..."
	@docker stop $(DOCKER_IMAGE) 2>/dev/null || true
	@docker rm $(DOCKER_IMAGE) 2>/dev/null || true
	@echo "✅ Container stopped"

all: clean docker-build
	@echo ""
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo "✅ ALL TASKS COMPLETED SUCCESSFULLY"
	@echo "═══════════════════════════════════════════════════════════════════════════════"
