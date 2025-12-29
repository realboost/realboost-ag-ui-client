# How to Run - AG-UI Motif Client

## Quick Start (< 1 minute)

```bash
# 1. Install dependencies (first time only)
make install

# 2. Start development server
make dev
```

Open http://localhost:3000 in your browser!

## What You'll See

### 1. Modern Motif UI
- Professional EY branding
- Dark/Light theme toggle
- Clean, responsive layout

### 2. Chat Interface (Left Panel)
- Send messages to AI agent
- View conversation history
- Streaming responses

### 3. Widget Display (Right Panel)
- Interactive widget rendering
- 8 widget types available:
  - 🌤 Weather
  - 📈 Line Chart
  - 📊 Bar Chart
  - 🥧 Pie Chart
  - 📋 Poll
  - 📉 Stats
  - 📅 Calendar
  - 📦 Table

## Testing Without Agent

**Enable Mock Mode:**
1. Click "Mock Off" button in header
2. Button changes to "Mock On"
3. Click any widget suggestion
4. See mock data instantly!

This is perfect for:
- ✅ Testing UI components
- ✅ Development without backend
- ✅ Demos and presentations

## Testing With Agent

**Connect to A2A Agent:**
1. Start your agent (e.g., port 5015)
2. Click "Connect A2A" in header
3. Enter endpoint URL
4. Click "Discover Agent"
5. Click "Connect"

Now send messages and get real agent responses!

## Key Features to Try

### 1. Theme Toggle
- Click theme switch in header
- Watch entire UI change color scheme
- Persists across page refreshes

### 2. Event Log
- Click "Events (N)" button
- See all AG-UI protocol events
- Drag to resize panel
- Click fullscreen icon for full view

### 3. Copy Widget JSON
- Display any widget
- Click "Copy JSON" button
- Get formatted JSON for system prompts

### 4. Help Command
- Type "help" in chat
- See all available widgets
- Click suggestions to test

## Make Commands

```bash
# Development
make install          # Install dependencies
make dev              # Start dev server
make run              # Alias for dev

# Build
make build            # Build for production

# Docker
make docker-build     # Build Docker image
make docker-run       # Run in container
make docker-stop      # Stop container

# Cleanup
make clean            # Remove temporary files

# Info
make help             # Show available commands
make info             # Detailed command info
```

## NPM Commands

```bash
npm install           # Install dependencies
npm run dev           # Start dev server (both client & server)
npm run dev:client    # Start client only
npm run dev:server    # Start server only
npm run build         # Build for production
npm run preview       # Preview production build
npm run lint          # Run linter
```

## Project Structure

```
src/
├── lib/
│   └── ag-ui-handler.js          # ⭐ Reusable AG-UI library
├── components/
│   ├── motif/                    # Motif components
│   │   ├── Header.jsx
│   │   ├── ChatArea.jsx
│   │   ├── WidgetDisplay.jsx
│   │   └── AgentConnectionDialog.jsx
│   ├── chat/                     # Chat components
│   └── widgets/                  # Widget renderers
├── agui/                         # AG-UI protocol
├── AppMotif.jsx                  # ⭐ Main app
└── main.jsx                      # Entry point
```

## Documentation

- **Quick Start**: [QUICK_START_MOTIF.md](./QUICK_START_MOTIF.md)
- **Testing**: [TEST_GUIDE.md](./TEST_GUIDE.md)
- **Architecture**: [MOTIF_ARCHITECTURE.md](./MOTIF_ARCHITECTURE.md)
- **Setup**: [MOTIF_SETUP.md](./MOTIF_SETUP.md)
- **Index**: [DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md)

## Ports

- **3000**: Client (Vite dev server)
- **3060**: Server (Express proxy)

## Browser Support

- Chrome/Edge (recommended)
- Firefox
- Safari

## Troubleshooting

### Port in use?
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

### Not loading?
1. Check browser console (F12)
2. Verify npm install completed
3. Try: `make clean && make install && make dev`

### Styles broken?
1. Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
2. Check src/index.css imports motif-fallback.css
3. Clear browser cache

## What's Running?

When you run `make dev`, two servers start:

1. **Vite Dev Server** (port 3000)
   - Hot module replacement
   - React app
   - Fast refresh

2. **Express Server** (port 3060)
   - Proxies requests to A2A agents
   - Handles CORS
   - Server-sent events (SSE)

## Production Deployment

```bash
# Build
make build

# Output in dist/ folder
dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   └── index-[hash].css
```

Deploy `dist/` folder to any static host:
- Netlify
- Vercel
- AWS S3 + CloudFront
- GitHub Pages
- nginx

## Docker Deployment

```bash
# Build image
make docker-build

# Run container
make docker-run

# Access at http://localhost:3000
```

## Environment Variables

Create `.env` file for customization:

```bash
VITE_API_URL=http://localhost:3060
VITE_DEFAULT_AGENT_URL=http://localhost:5015
```

## Next Steps

1. ✅ **App running?** → Try mock mode and test features
2. 📖 **Learn more?** → Read [QUICK_START_MOTIF.md](./QUICK_START_MOTIF.md)
3. 🔧 **Customize?** → See [MOTIF_ARCHITECTURE.md](./MOTIF_ARCHITECTURE.md)
4. 🎨 **Install Motif?** → See [MOTIF_SETUP.md](./MOTIF_SETUP.md)

## Support

- Check browser console for errors
- See [TEST_GUIDE.md](./TEST_GUIDE.md) for testing checklist
- Review [DOCUMENTATION_INDEX.md](./DOCUMENTATION_INDEX.md) for all docs

---

**Enjoy your AG-UI Motif client!** 🚀
