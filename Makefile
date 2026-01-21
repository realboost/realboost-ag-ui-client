.PHONY: help info run clean docker-build docker-run docker-stop serve all install dev build setup

# Default target - show help when just running 'make'
.DEFAULT_GOAL := help

# Variables
PROJECT_NAME := ag-ui-copilotkit-demo
DOCKER_IMAGE := ag-ui-copilotkit
DOCKER_TAG ?= latest
CLIENT_PORT := 3000
SERVER_PORT := 3060
PORT := $(CLIENT_PORT)

# Default target
help:
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo "              AG-UI + CopilotKit Demo - Build Automation"
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo "Available targets:"
	@echo "  make help             - Show this help message"
	@echo "  make info             - Show detailed command information"
	@echo "  make setup            - Complete setup (install + verify)"
	@echo "  make install          - Install npm dependencies"
	@echo "  make dev              - Run development server (client + backend)"
	@echo "  make run              - Run development server (alias for dev)"
	@echo "  make build            - Build for production"
	@echo "  make start            - Run production build"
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
	@echo "  make setup && make dev"
	@echo ""
	@echo "For detailed information: make info"

# Detailed information
info:
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo "         AG-UI + CopilotKit Demo - Detailed Command Information"
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo ""
	@echo "🚀 SETUP COMMANDS"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@echo "  make setup"
	@echo "    Complete first-time setup"
	@echo "    - Installs npm dependencies"
	@echo "    - Verifies Node.js version"
	@echo "    - Checks required packages"
	@echo "    Requires: Node.js 18+"
	@echo "    Time: ~60-120 seconds"
	@echo ""
	@echo "  make install"
	@echo "    Installs npm dependencies only"
	@echo "    Requires: Node.js and npm"
	@echo "    Time: ~30-60 seconds"
	@echo ""
	@echo "🚀 DEVELOPMENT COMMANDS"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@echo "  make dev / make run"
	@echo "    Runs development server with hot reload"
	@echo "    - Client (Vite): http://localhost:$(CLIENT_PORT)"
	@echo "    - Server (Express): http://localhost:$(SERVER_PORT)"
	@echo "    - API calls proxied from client to server"
	@echo "    Requires: Node.js, make install"
	@echo "    Stop: Ctrl+C"
	@echo ""
	@echo "  make build"
	@echo "    Builds production bundle"
	@echo "    Output: dist/ folder"
	@echo "    Time: ~15-30 seconds"
	@echo ""
	@echo "  make start"
	@echo "    Runs production build"
	@echo "    Requires: make build"
	@echo "    URL: http://localhost:$(PORT)"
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
	@echo "    make setup && make dev"
	@echo ""
	@echo "  Daily development:"
	@echo "    make dev"
	@echo ""
	@echo "  Production build:"
	@echo "    make build && make start"
	@echo ""
	@echo "  Docker deployment:"
	@echo "    make docker-build && make docker-run"
	@echo ""
	@echo "  Clean rebuild:"
	@echo "    make clean && make setup && make build"
	@echo ""
	@echo "  Testing widgets:"
	@echo "    make dev  # Then toggle 'Mock On' in UI"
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
	@echo "  src/                      - Source code (React components)"
	@echo "    ├── AppWithCopilot.jsx  - Main application with CopilotKit"
	@echo "    ├── main.jsx            - Entry point with CopilotKit provider"
	@echo "    ├── components/         - UI components"
	@echo "    │   ├── chat/           - Chat components"
	@echo "    │   └── widgets/        - Widget library"
	@echo "    ├── agui/               - AG-UI protocol implementation"
	@echo "    └── style/              - SCSS styling"
	@echo "  server/                   - Express server"
	@echo "    ├── index.js            - Main server file"
	@echo "    └── routes/             - API routes"
	@echo "        ├── copilotkit.js   - CopilotKit runtime endpoint"
	@echo "        └── proxy.js        - AG-UI proxy"
	@echo "  public/                   - Static assets"
	@echo "  dist/                     - Production build output"
	@echo ""
	@echo "🔗 USEFUL URLS (when running)"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@echo "  Client (Dev):             http://localhost:$(CLIENT_PORT)"
	@echo "  Server (Dev):             http://localhost:$(SERVER_PORT)"
	@echo "  Health Check:             http://localhost:$(CLIENT_PORT)/health"
	@echo "  Production:               http://localhost:3000"
	@echo ""
	@echo "📖 DOCUMENTATION"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@echo "  Quick Reference:          QUICK_REFERENCE.md"
	@echo "  Quick Start:              README_COPILOTKIT.md"
	@echo "  Full Integration Guide:   COPILOTKIT_INTEGRATION_COMPLETE.md"
	@echo "  Migration Summary:        MIGRATION_SUMMARY.md"
	@echo ""
	@echo "🎯 KEY FEATURES"
	@echo "────────────────────────────────────────────────────────────────────────────────"
	@echo "  ✅ CopilotKit chat interface"
	@echo "  ✅ AG-UI protocol integration"
	@echo "  ✅ AgentMachine widget library"
	@echo "  ✅ Mock mode for testing"
	@echo "  ✅ Event logging & debugging"
	@echo "  ✅ Agent connection management"
	@echo ""
	@echo "═══════════════════════════════════════════════════════════════════════════════"

setup:
	@echo "🚀 AG-UI + CopilotKit Setup"
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo ""
	@echo "Step 1/3: Checking Node.js version..."
	@if command -v node >/dev/null 2>&1; then \
		NODE_VERSION=$$(node -v | cut -d'v' -f2 | cut -d'.' -f1); \
		if [ $$NODE_VERSION -ge 18 ]; then \
			echo "✅ Node.js $$(node -v) (requires 18+)"; \
		else \
			echo "❌ Error: Node.js version too old (found $$(node -v), need 18+)"; \
			exit 1; \
		fi \
	else \
		echo "❌ Error: Node.js not found"; \
		echo ""; \
		echo "Please install Node.js 18+:"; \
		echo "  macOS:   brew install node"; \
		echo "  Linux:   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -"; \
		echo "  Windows: Download from https://nodejs.org/"; \
		exit 1; \
	fi
	@echo ""
	@echo "Step 2/3: Installing dependencies..."
	@npm install
	@echo "✅ Dependencies installed"
	@echo ""
	@echo "Step 3/3: Verifying installation..."
	@npm list @copilotkit/react-core @copilotkit/react-ui @ag-ui/client --depth=0 | grep -E "@copilotkit|@ag-ui" || true
	@echo ""
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo "✅ SETUP COMPLETE"
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo ""
	@echo "Next steps:"
	@echo "  1. Start development server:  make dev"
	@echo "  2. Open browser:              http://localhost:$(CLIENT_PORT)"
	@echo "  3. Try example queries or click widget buttons"
	@echo ""
	@echo "For help:  make info"
	@echo ""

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
	@echo "🚀 AG-UI + CopilotKit Demo"
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo "Starting development servers..."
	@echo ""
	@echo "📍 Client (Vite):       http://localhost:$(CLIENT_PORT)"
	@echo "📍 Server (Express):    http://localhost:$(SERVER_PORT)"
	@echo "📍 Health Check:        http://localhost:$(CLIENT_PORT)/health"
	@echo ""
	@echo "🎯 Features:"
	@echo "  • CopilotKit chat interface on the left"
	@echo "  • Widget display in the main area"
	@echo "  • Mock mode for testing (toggle in header)"
	@echo "  • Event log for debugging (button in header)"
	@echo ""
	@echo "💡 Try these queries:"
	@echo "  'Show weather in Austin'"
	@echo "  'Display revenue analytics'"
	@echo "  'Create a poll'"
	@echo ""
	@echo "ℹ️  Note: Vite client proxies /api calls to Express server"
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
	@echo ""
	@echo "To run production build:"
	@echo "  make start"

start:
	@echo "🚀 Starting production server..."
	@echo "📍 URL: http://localhost:$(PORT)"
	@echo ""
	@npm start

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
	@echo "🐳 Building Docker image: $(DOCKER_IMAGE):$(DOCKER_TAG)"
	@echo "This may take 1-2 minutes..."
	@docker build -t $(DOCKER_IMAGE):$(DOCKER_TAG) .
	@echo "✅ Docker image built successfully"
	@echo ""
	@echo "To run the image:"
	@echo "  make docker-run"

docker-run:
	@echo "🐳 Running Docker container: $(DOCKER_IMAGE)"
	@echo "📍 URL: http://localhost:$(PORT)"
	@echo "Stop with: Ctrl+C or 'make docker-stop'"
	@echo ""
	@docker run -d -p $(PORT):8080 --name $(DOCKER_IMAGE) $(DOCKER_IMAGE):$(DOCKER_TAG)
	@echo "✅ Container started"
	@echo ""
	@echo "View logs with: docker logs -f $(DOCKER_IMAGE)"
	@echo "Stop with: make docker-stop"

docker-stop:
	@echo "🐳 Stopping Docker container..."
	@docker stop $(DOCKER_IMAGE) 2>/dev/null || true
	@docker rm $(DOCKER_IMAGE) 2>/dev/null || true
	@echo "✅ Container stopped"

all: clean docker-build
	@echo ""
	@echo "═══════════════════════════════════════════════════════════════════════════════"
	@echo "✅ ALL TASKS COMPLETED SUCCESSFULLY"
	@echo "═══════════════════════════════════════════════════════════════════════════════"
