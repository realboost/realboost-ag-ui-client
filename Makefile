.PHONY: help info run clean docker-build docker-run docker-stop serve all install dev build

# Default target - show help when just running 'make'
.DEFAULT_GOAL := help

# Variables
PROJECT_NAME := ag-ui-a2a-demo
DOCKER_IMAGE := ag-ui-prototype-wc
DOCKER_TAG ?= latest
PORT := 3000

# Default target
help:
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo "                  AG-UI + A2A Demo (Motif) - Build Automation"
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo "Available targets:"
	@echo "  make help             - Show this help message"
	@echo "  make info             - Show detailed command information"
	@echo "  make install          - Install npm dependencies"
	@echo "  make dev              - Run development server (npm run dev)"
	@echo "  make run              - Run development server (alias for dev)"
	@echo "  make build            - Build for production"
	@echo "  make clean            - Clean temporary files and node_modules"
	@echo "  make docker-build     - Build Docker image"
	@echo "  make docker-run       - Run Docker container"
	@echo "  make docker-stop      - Stop running Docker containers"
	@echo ""
	@echo "Environment variables:"
	@echo "  DOCKER_TAG=$(DOCKER_TAG)"
	@echo "  PORT=$(PORT)"
	@echo ""
	@echo "Quick Start:"
	@echo "  make install && make dev"
	@echo ""
	@echo "For detailed information: make info"

# Detailed information
info:
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo "           AG-UI + A2A Demo (Motif) - Detailed Command Information"
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo ""
	@echo "🚀 DEVELOPMENT COMMANDS"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@echo "  make install"
	@echo "    Installs npm dependencies"
	@echo "    Requires: Node.js and npm"
	@echo "    Time: ~30-60 seconds"
	@echo ""
	@echo "  make dev / make run"
	@echo "    Runs development server with hot reload"
	@echo "    Requires: Node.js, make install"
	@echo "    URLs:"
	@echo "      - Client: http://localhost:3000"
	@echo "      - Server: http://localhost:8080"
	@echo "    Stop: Ctrl+C"
	@echo ""
	@echo "  make build"
	@echo "    Builds production bundle"
	@echo "    Output: dist/ folder"
	@echo ""
	@echo "  make serve"
	@echo "    Alias for 'make dev'"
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
	@echo "  First time setup:"
	@echo "    make install && make dev"
	@echo ""
	@echo "  Local development:"
	@echo "    make dev"
	@echo ""
	@echo "  Production build:"
	@echo "    make build"
	@echo ""
	@echo "  Docker deployment:"
	@echo "    make docker-build && make docker-run"
	@echo ""
	@echo "  Clean rebuild:"
	@echo "    make clean && make install && make build"
	@echo ""
	@echo "📊 CURRENT CONFIGURATION"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@if command -v node >/dev/null 2>&1; then \
		echo "  Node.js: Installed"; \
		node --version | sed 's/^/    Version: /'; \
	else \
		echo "  Node.js: Not found (REQUIRED)"; \
	fi
	@if command -v npm >/dev/null 2>&1; then \
		echo "  npm: Installed"; \
		npm --version | sed 's/^/    Version: /'; \
	else \
		echo "  npm: Not found (REQUIRED)"; \
	fi
	@if command -v docker >/dev/null 2>&1; then \
		echo "  Docker: Installed"; \
		docker --version | sed 's/^/    /'; \
	else \
		echo "  Docker: Not found (optional)"; \
	fi
	@echo ""
	@echo "📁 PROJECT STRUCTURE"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@echo "  src/              - Source code (React components)"
	@echo "    ├── lib/        - AG-UI handler library"
	@echo "    ├── components/ - UI components"
	@echo "    ├── agui/       - AG-UI protocol implementation"
	@echo "    └── AppMotif.jsx - Main Motif application"
	@echo "  server/           - Express server for proxying"
	@echo "  public/           - Static assets"
	@echo "  dist/             - Production build output"
	@echo ""
	@echo "🔗 USEFUL URLS (when running)"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@echo "  Client:           http://localhost:3000"
	@echo "  Server:           http://localhost:3060"
	@echo "  Documentation:    See QUICK_START_MOTIF.md"
	@echo ""
	@echo "📖 DOCUMENTATION"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@echo "  Quick Start:      QUICK_START_MOTIF.md"
	@echo "  Architecture:     MOTIF_ARCHITECTURE.md"
	@echo "  Setup Guide:      MOTIF_SETUP.md"
	@echo "  Documentation:    DOCUMENTATION_INDEX.md"
	@echo ""
	@echo "═══════════════════════════════════════════════════════════════════════════════"

install:
	@echo "📦 Installing dependencies..."
	@if command -v npm >/dev/null 2>&1; then \
		npm install; \
		echo "✅ Dependencies installed"; \
	else \
		echo "❌ Error: npm not found"; \
		echo "Please install Node.js and npm"; \
		exit 1; \
	fi

dev:
	@echo ""
	@echo "🚀 AG-UI + A2A Demo (Motif Version)"
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo "Starting development server..."
	@echo "📍 Client: http://localhost:3000"
	@echo "📍 Server: http://localhost:3060"
	@echo ""
	@echo "Stop with: Ctrl+C"
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo ""
	@npm run dev

run: dev

build:
	@echo "🏗️  Building for production..."
	@npm run build
	@echo "✅ Build complete - see dist/ folder"

serve: dev

clean:
	@echo "🧹 Cleaning temporary files..."
	@find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	@find . -type f -name ".DS_Store" -delete 2>/dev/null || true
	@find . -type f -name "*.pyc" -delete 2>/dev/null || true
	@rm -rf node_modules 2>/dev/null || true
	@rm -rf dist 2>/dev/null || true
	@rm -f package-lock.json 2>/dev/null || true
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
