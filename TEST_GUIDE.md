# Testing Guide - AG-UI Motif Client

## Quick Test

### 1. Start the Development Server

```bash
make dev
# or
npm run dev
```

This will start:
- **Client**: http://localhost:3000 (Vite dev server with hot reload)
- **Server**: http://localhost:3060 (Express proxy server)

### 2. Test the Application

Open your browser to **http://localhost:3000**

#### Expected UI Elements

You should see:
- ✅ **Header** with EY logo and "EY.ai AG-UI + A2A Starterkit" title
- ✅ **Theme toggle** (Light/Dark mode)
- ✅ **Mock mode toggle** button
- ✅ **Events counter** button
- ✅ **Connect A2A** button
- ✅ **Resources dropdown**
- ✅ **User avatar**
- ✅ **Chat panel** on the left (420px width)
- ✅ **Widget display area** on the right
- ✅ **8 widget suggestion chips** (🌤 Weather, 📈 Line Chart, etc.)

#### Test Features

**1. Test Mock Mode (No Agent Required)**

a. Click "Mock Off" button to toggle → should change to "Mock On"
b. Click any widget suggestion chip (e.g., 🌤 Weather)
c. Should see:
   - Loading indicator
   - Streaming message in chat
   - Widget appears on the right side
   - Widget is wrapped in Motif Card with header

**2. Test Theme Toggle**

a. Click the theme toggle switch
b. Should see:
   - Background color changes (light ↔ dark)
   - All component colors adapt to theme
   - Text contrast maintains readability

**3. Test Event Log**

a. Send a message or trigger a widget
b. Click "Events (N)" button in header
c. Should see:
   - Event log panel appears at bottom
   - Shows all AG-UI protocol events
   - Can resize panel by dragging handle
   - Can toggle fullscreen mode

**4. Test A2A Connection (Optional - Requires Agent)**

a. Click "Connect A2A" button
b. Enter agent endpoint (default: http://localhost:5015)
c. Click "Discover Agent"
d. If agent is running:
   - Should show agent info card
   - Shows capabilities
   - Click "Connect" to connect

**5. Test Chat Interface**

a. Type "help" in chat input
b. Should see list of available widgets
c. Type any question
d. Should see:
   - Message appears in chat
   - Loading indicator
   - Response streams in (if connected to agent or mock mode)

**6. Test Widget JSON Copy**

a. Display any widget
b. Click "Copy JSON" button in widget header
c. Should see "Copied!" confirmation
d. Paste clipboard - should have widget JSON

## Manual Testing Checklist

### Visual Elements
- [ ] Header displays correctly with EY logo
- [ ] Theme toggle works (light/dark)
- [ ] All buttons are styled correctly
- [ ] Chat messages display properly
- [ ] Widgets render without errors
- [ ] Colors match Motif design tokens

### Functionality
- [ ] Can send messages via chat input
- [ ] Mock mode generates widgets
- [ ] Event log displays events
- [ ] Theme persists across refreshes
- [ ] Widget suggestions are clickable
- [ ] Copy JSON works
- [ ] A2A connection dialog opens

### Responsiveness
- [ ] Layout works on different screen sizes
- [ ] Chat panel is scrollable
- [ ] Widget area is scrollable
- [ ] Event log is resizable

### Error Handling
- [ ] Graceful fallback when Motif packages missing
- [ ] Error messages display in chat
- [ ] Failed A2A connection shows error

## Browser Console Tests

Open browser DevTools (F12) → Console tab

### 1. Check Motif Availability

You should see one of these logs:
```
[Motif] Motif packages not installed, using fallback components
```
or if packages are installed:
```
[Motif] Using official Motif web components
```

### 2. Check for Errors

Should NOT see:
- ❌ Module import errors
- ❌ Component render errors
- ❌ React errors or warnings

### 3. Check AG-UI Events

When sending messages, you should see:
```
[AG-UI Handler] RUN_STARTED
[AG-UI Handler] TEXT_MESSAGE_START
[AG-UI Handler] TEXT_MESSAGE_CONTENT
[AG-UI Handler] STATE_SNAPSHOT
[AG-UI Handler] RUN_FINISHED
```

## Performance Testing

### Load Time
- [ ] Initial page load < 3 seconds
- [ ] Hot reload works in < 1 second
- [ ] Widget rendering < 500ms

### Memory
- [ ] No memory leaks after multiple interactions
- [ ] Event log size limited (max 1000 events)

### Network
- [ ] Static assets load correctly
- [ ] No 404 errors for resources
- [ ] Proxy server routes requests correctly

## Common Issues & Solutions

### Issue: Port Already in Use

**Error**: `EADDRINUSE: address already in use :::3000`

**Solution**:
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
# Or use different port
PORT=3001 npm run dev
```

### Issue: Module Not Found

**Error**: `Cannot find module '@/components/motif'`

**Solution**:
```bash
# Check vite.config.js has correct alias
# Restart dev server
make dev
```

### Issue: Styles Not Loading

**Error**: Motif components look unstyled

**Solution**:
```bash
# Check src/index.css imports motif-fallback.css
# Force reload: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
```

### Issue: White Screen

**Error**: Blank page

**Solution**:
1. Check browser console for errors
2. Verify AppMotif.jsx has no syntax errors
3. Try original app: change main.jsx to import App instead of AppMotif

## Build Testing

### Production Build

```bash
make build
# or
npm run build
```

Should create `dist/` folder with:
- `index.html`
- `assets/` folder with bundled JS and CSS
- No errors during build

### Preview Production Build

```bash
npm run preview
```

Opens http://localhost:4173 with production build

## Docker Testing

### Build Docker Image

```bash
make docker-build
```

Should complete without errors

### Run Docker Container

```bash
make docker-run
```

Open http://localhost:3000 - should work same as dev server

### Stop Docker Container

```bash
make docker-stop
```

## Testing with Real A2A Agent

If you have an A2A agent running:

1. **Start your agent** (e.g., on port 5015)
2. **Open app**: http://localhost:3000
3. **Click "Connect A2A"**
4. **Enter endpoint**: http://localhost:5015
5. **Click "Discover Agent"**
6. **Should see**:
   - Agent name and description
   - Capabilities list
   - AG-UI support status
7. **Click "Connect"**
8. **Send message** in chat
9. **Should see**:
   - Real streaming responses
   - Actual widgets from agent
   - Event log with real events

## Automated Testing (Future)

### Unit Tests

```bash
npm test
```

### E2E Tests

```bash
npm run test:e2e
```

## Success Criteria

The app is working correctly if:
- ✅ Loads without errors
- ✅ Mock mode generates all 8 widget types
- ✅ Theme toggle changes colors
- ✅ Event log displays events
- ✅ Chat accepts input and displays messages
- ✅ Motif fallback styles apply correctly
- ✅ No console errors (except Motif package warnings)
- ✅ Can connect to A2A agent (if available)
- ✅ Build completes successfully
- ✅ Production build works

## Reporting Issues

When reporting issues, include:
1. **Browser** and version
2. **Console errors** (screenshot or text)
3. **Steps to reproduce**
4. **Expected vs actual behavior**
5. **Network tab** (if relevant)

## Next Steps After Testing

1. ✅ **Confirmed working?** → See QUICK_START_MOTIF.md for features
2. 📖 **Want to customize?** → See MOTIF_ARCHITECTURE.md
3. 🔧 **Installing Motif packages?** → See MOTIF_SETUP.md
4. 🚀 **Deploy to production?** → Build with `make build`

---

**Happy Testing!** 🎉
