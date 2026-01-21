# 🔍 Debug: Property Widget Not Displaying

**Issue**: When typing "properties in 78642", the widget doesn't display

---

## 🔧 Fixes Applied

### 1. Enhanced Server-Side Trigger
```python
# Updated condition
elif "78642" in user_msg or ("propert" in user_msg and ("78642" in user_msg or "in" in user_msg or "at" in user_msg)):
    print(f"[TRIGGER] Property discovery triggered for: {user_msg}")
    widget_data = {
        "type": "property_discovery",
        "data": {
            "zipCode": "78642",
            "count": 5
        }
    }
    response_text = "🏡 I found 5 properties..."
```

### 2. Added Debug Logging
**Server** (`agui_simple.py`):
- Print when checking triggers
- Print when widget is triggered
- Print when widget is sent

**Client** (`AppMantineFinal.jsx`):
- Log when STATE_SNAPSHOT received
- Log widget data being set

---

## 🧪 How to Debug

### Step 1: Check Browser Console
```
1. Open http://localhost:3000
2. Open browser DevTools (F12)
3. Go to Console tab
4. Type "properties in 78642" in chat
5. Look for these logs:
   - [AG-UI Event] STATE_SNAPSHOT
   - [STATE_SNAPSHOT] Received widget: {...}
   - [STATE_SNAPSHOT] Setting widget to: {...}
```

### Step 2: Check Server Logs
```
Terminal where server is running should show:
- [DEBUG] Checking triggers for message: 'properties in 78642'
- [TRIGGER] Property discovery triggered for: properties in 78642
- [DEBUG] Sending widget: {'type': 'property_discovery', ...}
```

### Step 3: Check Network Tab
```
1. In DevTools, go to Network tab
2. Filter for "agui"
3. Type "properties in 78642"
4. Click on the agui request
5. Go to Response tab
6. Look for:
   event: state_snapshot
   data: {"state":{"widget":{"type":"property_discovery",...}}}
```

---

## 🐛 Possible Issues

### Issue 1: Widget Not Registered
**Check**: Is `property_discovery` in `widgetComponents`?
```jsx
// src/components/widgets/index.js
const widgetComponents = {
  ...
  property_discovery: PropertyDiscoveryWidget,  // ✅ Must be here
};
```

### Issue 2: Trigger Not Matching
**Test Pattern**:
```python
user_msg = "properties in 78642"
# Should trigger: "78642" in user_msg → True
```

### Issue 3: Widget State Not Setting
**Check**: Does `setWidget` get called?
```jsx
case EventType.STATE_SNAPSHOT:
  console.log('[STATE_SNAPSHOT] Received:', event.state?.widget);
  if (event.state?.widget) {
    setWidget(event.state.widget);  // ✅ Should set
  }
```

### Issue 4: Component Error
**Check**: Error boundary catching errors?
```
Look for:
- "Widget Failed to Load" message
- Console errors
- Component stack trace
```

---

## ✅ Expected Behavior

### When Working Correctly
```
1. User types "properties in 78642"
2. Server logs: "[TRIGGER] Property discovery triggered..."
3. Server sends: state_snapshot event with widget data
4. Client logs: "[STATE_SNAPSHOT] Received widget: ..."
5. Client logs: "[STATE_SNAPSHOT] Setting widget to: ..."
6. UI: Property carousel appears
7. Shows 5 properties in carousel
```

---

## 🔍 Quick Test Commands

### Test 1: Direct Server Test
```bash
curl -X POST http://localhost:5020/agui \
  -H "Content-Type: application/json" \
  -d '{"messages": [{"role": "user", "content": "properties in 78642"}], "threadId": "test123"}'
```

Should return stream with:
```
event: state_snapshot
data: {"state":{"widget":{"type":"property_discovery",...}}}
```

### Test 2: Check Widget Registration
```bash
cd /Users/Matt.Perrins/projects/realboost/realboost-ag-ui-client
grep -n "property_discovery" src/components/widgets/index.js
```

Should show:
```
Line X: import PropertyDiscoveryWidget from './PropertyDiscoveryWidget';
Line Y: property_discovery: PropertyDiscoveryWidget,
```

### Test 3: Browser Console Test
```javascript
// In browser console, check if widget is set
// After typing "properties in 78642"
// Should see logs:
[AG-UI Event] STATE_SNAPSHOT Object
[STATE_SNAPSHOT] Received widget: {type: "property_discovery", ...}
[STATE_SNAPSHOT] Setting widget to: {type: "property_discovery", ...}
```

---

## 🚀 If Still Not Working

### Check These:
1. ✅ Server running on port 5020
2. ✅ Client running on port 3000
3. ✅ Widget registered in index.js
4. ✅ PropertyDiscoveryWidget.jsx exists
5. ✅ No console errors
6. ✅ Network request succeeds
7. ✅ STATE_SNAPSHOT event received
8. ✅ setWidget called

### Try These Commands:
```
# Test other widgets first
"weather"           → Should show weather
"show me stats"     → Should show stats
"help"              → Should show help widget

# If those work but properties doesn't:
# The issue is the trigger pattern in server
```

---

**Current Status**: Debug logging added, server restarted  
**Next**: Test in browser and check console/server logs  
**Expected**: Widget should display with debug info in logs
