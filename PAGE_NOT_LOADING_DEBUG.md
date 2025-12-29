# Page Not Loading - Debugging Steps

## Current Status

✅ **Server is running:** http://localhost:3000
✅ **HTML is loading:** Returns correct HTML
✅ **JS bundle exists:** 1.2MB file at `/assets/index-BBOXk8n_.js`
✅ **CSS is loading:** `/assets/index--s6WOxce.css`

## The Issue

The page HTML loads but the React app may not be mounting or rendering.

## Debugging Steps

### 1. Check Browser Console (MOST IMPORTANT)

Open http://localhost:3000 in browser, then:

```
Press F12 or Cmd+Option+I to open DevTools
Click "Console" tab
Look for RED error messages
```

**Common errors to look for:**
- `Failed to load module`
- `Unexpected token`
- `Cannot find module`
- `React is not defined`
- `Motif components failed to load`
- Any RED error message

**Take a screenshot of any errors you see!**

### 2. Check Network Tab

```
Open DevTools
Click "Network" tab
Refresh page (Cmd+R)
Look for:
  - Red/failed requests (404, 500 errors)
  - Which files failed to load
  - Status codes
```

**Specifically check:**
- `/assets/index-BBOXk8n_.js` - Should be 200 OK
- `/assets/index--s6WOxce.css` - Should be 200 OK
- `@ey-xd/motif-components` files - Should load

### 3. Check if React is Mounting

```
Open Console
Type: document.getElementById('root')
Press Enter
```

**Expected results:**
- If you see `<div id="root">...</div>` with children → React mounted
- If you see `<div id="root"></div>` empty → React NOT mounted

### 4. Test Basic HTML Page

```
Open: http://localhost:3000/test.html
```

**This page should:**
- Load instantly
- Show "Test Page - Server is Working!"
- Have NO errors in console

If this works but main page doesn't → Problem is in the React app

### 5. Check for Console Warnings

Look for YELLOW warnings about:
- Deprecated features
- Missing dependencies
- CORS issues
- Font loading issues (can ignore)

## Common Issues and Fixes

### Issue 1: Blank White Page, No Errors
**Cause:** CSS not loading or React not mounting
**Fix:** 
```bash
# Hard refresh browser
Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
```

### Issue 2: "Failed to fetch module"
**Cause:** Vite/build issue with paths
**Fix:**
```bash
cd /Users/Matt.Perrins/projects/art/starter-kits/ey-ai-art-ag-ui-client
rm -rf dist
npm run build
pkill -f "node.*server"
npm start
```

### Issue 3: Motif Components Not Loading
**Cause:** Web components not registered
**Check console for:**
```
Failed to load motif-components
CustomElementRegistry error
```
**Fix:** Rebuild with proper imports

### Issue 4: CORS Errors
**Cause:** External resources blocked
**Check console for:**
```
blocked by CORS policy
```
**Usually safe to ignore** for fonts

### Issue 5: Service Worker Issues
**Cause:** Old service worker cached
**Fix:**
```javascript
// In browser console:
navigator.serviceWorker.getRegistrations().then(regs => {
  regs.forEach(reg => reg.unregister());
  window.location.reload();
});
```

## What to Share for Debugging

If page still not loading, share:

1. **Screenshot of Console tab** (F12 → Console)
2. **Screenshot of Network tab** (F12 → Network → refresh)
3. **Browser and version** (Chrome 120, Firefox 121, etc.)
4. **What you see** (white page, partial load, error message?)

## Quick Diagnostic Commands

Run these and share the output:

```bash
# Check server is running
curl -I http://localhost:3000

# Check JS loads
curl -I http://localhost:3000/assets/index-BBOXk8n_.js

# Check CSS loads  
curl -I http://localhost:3000/assets/index--s6WOxce.css

# Check test page
curl -s http://localhost:3000/test.html | grep "Server is Working"
```

## Test in Different Browser

```bash
# Try in order:
1. Chrome Incognito (Cmd+Shift+N)
2. Firefox Private (Cmd+Shift+P)  
3. Safari
4. Edge
```

If works in one browser but not another → Browser-specific issue

## Rebuild from Scratch

If all else fails:

```bash
cd /Users/Matt.Perrins/projects/art/starter-kits/ey-ai-art-ag-ui-client

# Stop everything
pkill -9 -f "node.*ey-ai-art-ag-ui-client"

# Clean rebuild
rm -rf dist node_modules
npm install
npm run build

# Start fresh
npm start

# Wait for "Listening on http://localhost:3000"
# Then open browser to http://localhost:3000
```

## Expected Working State

When page loads correctly you should see:

### Visual:
- Header with "Motif WC-React Starter Kit" title
- "Hide Events" / "Show Events" button in header
- Left side: Chat interface with suggestion chips
- Right side: Widget panel (empty or with widget)
- Bottom: Event log (if shown)

### Console:
```javascript
// Should see these logs:
"AGUIMainContent received widget: ..."
"Creating widget: ..."
"Widget data: ..."

// No red errors
// Yellow warnings about fonts are OK
```

### Network:
```
All resources: 200 OK
index-BBOXk8n_.js: 1.2MB loaded
index--s6WOxce.css: 334KB loaded
Fonts: OK (or CORS warnings - ignorable)
```

## Next Steps

1. **Open browser to:** http://localhost:3000
2. **Open DevTools:** F12 or Cmd+Option+I  
3. **Check Console tab:** Look for errors
4. **Share screenshot:** of any errors you see

That will tell us exactly what's preventing the page from loading.
