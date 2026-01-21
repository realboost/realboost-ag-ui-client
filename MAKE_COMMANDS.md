# Make Commands Reference

Complete reference for all Makefile commands in the AG-UI + CopilotKit project.

## Quick Commands

```bash
# First time setup
make setup && make dev

# Daily development
make dev

# View all commands
make help

# Detailed information
make info
```

## All Available Commands

### 🚀 Setup Commands

#### `make setup`
Complete first-time setup with verification.

**What it does:**
- Checks Node.js version (requires 18+)
- Installs npm dependencies
- Verifies CopilotKit and AG-UI packages are installed
- Shows next steps

**Time:** ~60-120 seconds

**Example:**
```bash
make setup
```

**Output:**
```
🚀 AG-UI + CopilotKit Setup
═══════════════════════════════════════════════════════════════
Step 1/3: Checking Node.js version...
✅ Node.js v20.10.0 (requires 18+)

Step 2/3: Installing dependencies...
✅ Dependencies installed

Step 3/3: Verifying installation...
@copilotkit/react-core@1.x.x
@copilotkit/react-ui@1.x.x
@ag-ui/client@0.0.41

✅ SETUP COMPLETE

Next steps:
  1. Start development server:  make dev
  2. Open browser:              http://localhost:3060
  3. Try example queries or click widget buttons
```

#### `make install`
Install npm dependencies only (without verification).

**Use when:** Dependencies need to be reinstalled without full setup

**Time:** ~30-60 seconds

**Example:**
```bash
make install
```

### 🚀 Development Commands

#### `make dev` (or `make run`)
Start the development server with hot reload.

**What runs:**
- Vite dev server for client
- Express server for backend
- CopilotKit runtime endpoint
- AG-UI proxy

**URLs:**
- Application: http://localhost:3060
- CopilotKit Runtime: http://localhost:3060/api/copilotkit
- Health Check: http://localhost:3060/health

**Stop:** Press `Ctrl+C`

**Example:**
```bash
make dev
```

**Output:**
```
🚀 AG-UI + CopilotKit Demo
═══════════════════════════════════════════════════════════════
Starting development servers...

📍 Application:         http://localhost:3060
📍 CopilotKit Runtime:  http://localhost:3060/api/copilotkit
📍 Health Check:        http://localhost:3060/health

🎯 Features:
  • CopilotKit chat interface on the left
  • Widget display in the main area
  • Mock mode for testing (toggle in header)
  • Event log for debugging (button in header)

💡 Try these queries:
  'Show weather in Austin'
  'Display revenue analytics'
  'Create a poll'

Stop with: Ctrl+C
═══════════════════════════════════════════════════════════════
```

#### `make build`
Build the application for production.

**Output:** `dist/` folder

**Time:** ~15-30 seconds

**Example:**
```bash
make build
```

**Output:**
```
🏗️  Building for production...
✓ built in 14.52s
✅ Build complete - see dist/ folder

To run production build:
  make start
```

#### `make start`
Run the production build.

**Requires:** `make build` first

**URL:** http://localhost:3060

**Example:**
```bash
make build && make start
```

#### `make serve`
Alias for `make dev`.

### 🐳 Docker Commands

#### `make docker-build`
Build Docker image for the application.

**Image name:** `ag-ui-copilotkit:latest`

**Time:** ~1-2 minutes

**Example:**
```bash
make docker-build
```

**With custom tag:**
```bash
DOCKER_TAG=v1.0.0 make docker-build
```

#### `make docker-run`
Run the application in a Docker container.

**Requires:** `make docker-build` first

**URL:** http://localhost:3060

**Stop:** `make docker-stop` or `Ctrl+C`

**Example:**
```bash
make docker-build && make docker-run
```

**Custom port:**
```bash
PORT=8080 make docker-run
```

#### `make docker-stop`
Stop and remove the Docker container.

**Example:**
```bash
make docker-stop
```

### 🧹 Cleanup Commands

#### `make clean`
Remove temporary files and caches.

**What it removes:**
- `__pycache__` directories
- `.DS_Store` files
- `*.pyc` files
- `node_modules/`
- `dist/`
- `package-lock.json`

**Example:**
```bash
make clean
```

**Full rebuild:**
```bash
make clean && make setup && make build
```

### 📋 Help Commands

#### `make help`
Show quick help with all available commands.

**Example:**
```bash
make help
```

#### `make info`
Show detailed information about all commands, workflows, and project structure.

**Example:**
```bash
make info
```

## Common Workflows

### First Time Setup
```bash
# Complete setup from scratch
make setup

# Start development
make dev

# Open browser to http://localhost:3060
```

### Daily Development
```bash
# Start dev server
make dev

# Make changes - hot reload handles the rest
# Press Ctrl+C when done
```

### Testing Widgets
```bash
# Start dev server
make dev

# In browser:
# 1. Toggle "Mock On" in header
# 2. Click widget buttons to test
# 3. Or ask questions in chat
```

### Production Build
```bash
# Build for production
make build

# Test production build locally
make start

# Open browser to http://localhost:3060
```

### Docker Deployment
```bash
# Build Docker image
make docker-build

# Run container
make docker-run

# View logs
docker logs -f ag-ui-copilotkit

# Stop when done
make docker-stop
```

### Clean Rebuild
```bash
# Clean everything
make clean

# Fresh setup
make setup

# Build
make build
```

### Dependency Update
```bash
# Remove old dependencies
make clean

# Reinstall
make install

# Or use setup for verification
make setup
```

## Environment Variables

### PORT
Change the server port.

**Default:** 3060

**Example:**
```bash
PORT=8080 make dev
```

### DOCKER_TAG
Set Docker image tag.

**Default:** latest

**Example:**
```bash
DOCKER_TAG=v1.0.0 make docker-build
```

### NODE_ENV
Set Node.js environment.

**Values:** development, production

**Example:**
```bash
NODE_ENV=production make start
```

## Troubleshooting

### Port Already in Use
```bash
# Use different port
PORT=3061 make dev
```

### Dependencies Out of Sync
```bash
# Full reinstall
make clean
make setup
```

### Build Fails
```bash
# Clean rebuild
make clean
make install
make build
```

### Docker Issues
```bash
# Stop any running containers
make docker-stop

# Rebuild image
make docker-build

# Try again
make docker-run
```

### Node.js Version Error
```bash
# Check version
node --version

# Should be 18 or higher
# Update if needed:
# macOS: brew upgrade node
# Linux: See https://nodejs.org/
```

## Advanced Usage

### Running Only Client
```bash
npm run dev:client
```

### Running Only Server
```bash
npm run dev:server
```

### Custom Build Configuration
```bash
# Set environment
NODE_ENV=staging make build
```

### Verbose Output
```bash
# Use npm directly for more details
npm run dev
```

## Integration with IDEs

### VS Code
Add to `.vscode/tasks.json`:
```json
{
  "version": "2.0.0",
  "tasks": [
    {
      "label": "dev",
      "type": "shell",
      "command": "make dev",
      "problemMatcher": [],
      "presentation": {
        "reveal": "always",
        "panel": "new"
      }
    }
  ]
}
```

### IntelliJ IDEA
1. Open Run/Debug Configurations
2. Add new "Shell Script" configuration
3. Set script path: `make dev`
4. Set working directory: project root

## CI/CD Integration

### GitHub Actions
```yaml
name: Build and Test
on: [push]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: make setup
      - run: make build
      - run: make docker-build
```

### GitLab CI
```yaml
build:
  image: node:18
  script:
    - make setup
    - make build
```

## Quick Reference Card

| Command | What it does | Time |
|---------|-------------|------|
| `make setup` | Complete first-time setup | ~60-120s |
| `make install` | Install dependencies | ~30-60s |
| `make dev` | Start dev server | - |
| `make build` | Build for production | ~15-30s |
| `make start` | Run production build | - |
| `make clean` | Remove temp files | ~5s |
| `make docker-build` | Build Docker image | ~1-2m |
| `make docker-run` | Run Docker container | ~5s |
| `make docker-stop` | Stop Docker container | ~5s |
| `make help` | Show help | instant |
| `make info` | Show detailed info | instant |

## Resources

- **Quick Reference**: [QUICK_REFERENCE.md](./QUICK_REFERENCE.md)
- **Quick Start**: [README_COPILOTKIT.md](./README_COPILOTKIT.md)
- **Full Integration Guide**: [COPILOTKIT_INTEGRATION_COMPLETE.md](./COPILOTKIT_INTEGRATION_COMPLETE.md)
- **Migration Details**: [MIGRATION_SUMMARY.md](./MIGRATION_SUMMARY.md)

---

**Last Updated:** December 29, 2025  
**Version:** 1.0.0  
**Makefile Location:** `./Makefile`
