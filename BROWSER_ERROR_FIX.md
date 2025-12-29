# Browser Console Error Fix

## Error Message
```
Running database setup and migrations...
psql: error: could not translate host name "realboost-postgres" to address: Name does not resolve
```

## Root Cause Analysis

This error is **NOT** from the AG-UI client application. Here's why:

1. ✅ No PostgreSQL code in AG-UI client
2. ✅ No database setup in dist/index.html
3. ✅ Server logs clean (no database references)
4. ✅ No "realboost-postgres" in source code
5. ✅ This is a frontend-only application

## Likely Causes

### 1. Browser Extension Conflict
**Most Common:** A browser extension is trying to connect to a database

**Solution:**
```bash
# Open browser in incognito/private mode (disables extensions)
# Chrome/Edge: Cmd+Shift+N
# Firefox: Cmd+Shift+P
# Safari: Cmd+Shift+N

# Then navigate to: http://localhost:3000
```

### 2. Cached Browser Data
**Common:** Old scripts or service workers cached

**Solution:**
```bash
# Hard refresh the page:
# Chrome/Edge/Firefox: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
# Safari: Cmd+Option+R

# Or clear browser cache:
# Chrome: DevTools > Application > Clear storage > Clear site data
# Firefox: DevTools > Storage > Clear All
```

### 3. Service Worker from Previous Version
**Possible:** Old service worker still running

**Solution:**
```javascript
// Open browser console and run:
navigator.serviceWorker.getRegistrations().then(function(registrations) {
  for(let registration of registrations) {
    registration.unregister();
  }
});

// Then refresh the page
```

### 4. Different Application Running
**Possible:** Another app on same domain/port

**Solution:**
```bash
# Check what's running on port 3000
lsof -ti:3000

# Kill and restart
pkill -f "node.*3000"
cd /path/to/ey-ai-art-ag-ui-client
npm start
```

### 5. Docker Container From Another Project
**Possible:** "realboost-postgres" suggests a Docker container

**Solution:**
```bash
# Check running Docker containers
docker ps

# If you see realboost-postgres, stop it:
docker stop realboost-postgres

# Or stop all containers:
docker stop $(docker ps -q)
```

## Quick Fix Steps

### Step 1: Clean Browser State
```bash
1. Open browser DevTools (F12 or Cmd+Option+I)
2. Go to Application tab (Chrome) or Storage tab (Firefox)
3. Click "Clear storage" or "Clear all"
4. Check all boxes
5. Click "Clear site data"
6. Close DevTools
7. Hard refresh: Cmd+Shift+R
```

### Step 2: Try Incognito Mode
```bash
1. Open incognito/private window
2. Navigate to http://localhost:3000
3. If it works → browser extension issue
4. If still fails → continue to Step 3
```

### Step 3: Restart Server
```bash
# Kill all node processes
pkill -f "node.*3000"

# Restart server
cd /Users/Matt.Perrins/projects/art/starter-kits/ey-ai-art-ag-ui-client
npm start

# Wait for "Listening on http://localhost:3000"
# Open browser to http://localhost:3000
```

### Step 4: Check Browser Console
```bash
# Open DevTools Console (Cmd+Option+J)
# Look for:
# - Red errors (actual problems)
# - Yellow warnings (can ignore)
# - Source of postgres error (click to see file)
```

## Verify It's Working

### Expected Console Output
```javascript
// Should see:
AGUIMainContent received widget: {type: ...}
Creating widget: ... with callback: true
Widget data: {type: ..., data: {...}}

// Should NOT see:
database, postgres, psql, migrations
```

### Expected Behavior
1. ✅ Page loads at http://localhost:3000
2. ✅ Header visible with "Hide Events" button
3. ✅ Chat interface on left
4. ✅ Widget area on right
5. ✅ Suggestion chips clickable
6. ✅ Widgets display when clicked
7. ✅ Event log at bottom

## Test the Application

### Quick Test
```bash
1. Open http://localhost:3000
2. Click "☀️ Weather" chip
3. Verify weather widget displays on right
4. Check console - no database errors
5. Click "Hide Events" in header
6. Verify event log disappears
```

### If Still Seeing Postgres Error

**Option A: Identify Source**
```javascript
// In browser console, when error appears:
// Click the error to see the source file
// Take screenshot and check if it's from:
// - A browser extension
// - A different website/tab
// - The AG-UI app (unlikely)
```

**Option B: Fresh Browser Profile**
```bash
# Create new Chrome profile:
# Chrome > Menu > Settings > Add person

# Or use different browser:
# Try Firefox, Safari, or Edge
```

**Option C: Check Network Tab**
```bash
# DevTools > Network tab
# Look for requests to "realboost-postgres"
# Check which script is making the request
# Disable that source
```

## Diagnostic Commands

### Check Server Status
```bash
cd /Users/Matt.Perrins/projects/art/starter-kits/ey-ai-art-ag-ui-client

# Check if server running
lsof -ti:3000

# Check server logs
tail -50 /tmp/vite-final.log

# Test server response
curl http://localhost:3000
```

### Check Docker
```bash
# List containers
docker ps

# Check for postgres
docker ps | grep postgres

# Stop postgres if found
docker stop $(docker ps | grep postgres | awk '{print $1}')
```

### Check Browser Extensions
```bash
# Chrome: chrome://extensions
# Firefox: about:addons
# Safari: Safari > Preferences > Extensions

# Look for:
# - Database management tools
# - Dev tools
# - SQL clients
# - Any "RealBoost" extension
```

## Expected Application State

### Server
```
✅ Running on http://localhost:3000
✅ No database connections
✅ Serving static files from dist/
✅ No postgres references in logs
```

### Browser
```
✅ Page loads successfully
✅ No postgres errors
✅ Widgets display correctly
✅ Event log toggles
✅ All features working
```

## Still Having Issues?

If the error persists after trying all steps:

1. **Take Screenshots:**
   - Browser console showing full error
   - Network tab showing requests
   - Source file causing error

2. **Check Environment:**
   ```bash
   # What's running?
   ps aux | grep node
   ps aux | grep postgres
   
   # What ports are in use?
   lsof -i:3000
   lsof -i:5432  # Default Postgres port
   ```

3. **Verify Source Code:**
   ```bash
   # Search for postgres in source
   grep -r "postgres\|psql" src/
   grep -r "postgres\|psql" server/
   grep -r "realboost" .
   ```

4. **Nuclear Option - Fresh Start:**
   ```bash
   # Kill everything
   pkill -f node
   pkill -f postgres
   docker stop $(docker ps -q)
   
   # Clear npm cache
   npm cache clean --force
   
   # Rebuild
   cd /Users/Matt.Perrins/projects/art/starter-kits/ey-ai-art-ag-ui-client
   rm -rf node_modules dist
   npm install
   npm run build
   npm start
   ```

## Conclusion

The postgres error is **NOT from the AG-UI application**. It's most likely:
- Browser extension trying to connect to a database
- Cached script from a different application
- Service worker from previous development work
- Another tab/window running a different app

**Solution: Try incognito mode first, then clear browser cache.**

The AG-UI application is frontend-only and doesn't use PostgreSQL.
