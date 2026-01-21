# 🚀 Quick Start - AG-UI Client

**One-page guide to get started immediately**

---

## ⚡ 30-Second Start

```bash
cd /Users/Matt.Perrins/projects/realboost/realboost-ag-ui-client
make dev
```

Browser opens → http://localhost:3000  
Toggle "Mock On" → Click widget buttons → Done!

---

## 📋 Prerequisites

- ✅ Node.js 18+
- ✅ npm or yarn
- ⚪ Server agent (optional, for real queries)

---

## 🎯 Quick Commands

```bash
make setup    # First-time setup (run once)
make dev      # Start development (most common)
make build    # Build for production
make start    # Run production build
make clean    # Clean temp files
make help     # Show all commands
```

---

## 🔌 With Server Agent

```bash
# Terminal 1: Start server agent
cd ../realboost-ag-ui-server-agent
make dev

# Terminal 2: Start client
cd ../realboost-ag-ui-client
make dev
```

Client auto-connects to port 5020

---

## 🎭 Without Server (Mock Mode)

```bash
make dev

# In browser:
1. Click "Mock Off" → Toggle to "Mock On"
2. Click any widget button
3. Widget displays instantly
```

---

## 🧩 Test Widgets

With server agent running, try:

```
"Show weather in Austin"
"Display revenue analytics"
"Create a poll about favorite colors"
"Show dashboard metrics"
```

---

## 🐛 Troubleshooting

### Port in use
```bash
lsof -ti:3000,3060 | xargs kill -9
make dev
```

### Build fails
```bash
make clean
make setup
make build
```

### Agent won't connect
```bash
# Check server is running on port 5020
curl http://localhost:5020/health

# Or use mock mode instead
Toggle "Mock On" in browser
```

---

## 📊 What You'll See

### UI Layout
```
┌────────────────────────────────────────┐
│ Header [Mock On] [Events] [Connect]   │
├──────────┬─────────────────────────────┤
│          │                             │
│  Chat    │     Widget Display          │
│  Panel   │                             │
│          │     (Charts, Stats, etc)    │
│          │                             │
└──────────┴─────────────────────────────┘
```

### Available Widgets
- 📈 Charts (line, bar, pie)
- 📊 Stats dashboards
- 📋 Polls
- 📅 Calendar
- 📦 Tables
- 🌤 Weather

---

## 🔍 Status Indicators

| Color | Meaning |
|-------|---------|
| 🟢 Green | Connected to server |
| 🟡 Yellow | Connecting... |
| ⚪ Gray | Not connected (use mock) |

---

## 📖 More Info

- **Complete Guide**: [FINAL_WORKING_SETUP.md](./FINAL_WORKING_SETUP.md)
- **All Commands**: [MAKE_COMMANDS.md](./MAKE_COMMANDS.md)
- **Errors Fixed**: [ERRORS_FIXED.md](./ERRORS_FIXED.md)
- **Full README**: [README.md](./README.md)

---

## ✅ Validation

Everything working? Check:

```bash
# Build passes
npm run build
# ✓ built in 1.90s

# Health responds
curl http://localhost:3000/health
# {"status":"ok","timestamp":"..."}

# Page loads
curl http://localhost:3000
# <!DOCTYPE html>...
```

---

## 🎉 You're Ready!

The app is now:
- ✅ Running on port 3000
- ✅ Free of Motif dependencies
- ✅ Using original styling
- ✅ Connected to port 5020 (when server running)
- ✅ All widgets functional
- ✅ Mock mode available

**Enjoy! 🚀**
