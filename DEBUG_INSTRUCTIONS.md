# Debug Instructions

## Current Issues (from screenshot)

1. **Weather widget shows blank** - Right panel is empty
2. **Event log shows raw text** - Not styled Motif table, just plain text events
3. **Events not expandable** - Should be interactive rows with expand/collapse

## Debug Steps

### 1. Check WeatherWidget Data

Open browser console and look for:
```
WeatherWidget received data: {...}
WeatherWidget normalized data: {...}
```

**If you see "returning null":**
- The data format is not recognized
- Share the data object so I can fix the normalizer

**If you don't see these logs:**
- Weather widget component not mounting
- Check WidgetPanel is calling WeatherWidget correctly

### 2. Check EventLog Rendering

The event log at bottom should show:
- ✅ Styled Motif table with borders
- ✅ Color-coded event types (green for START, blue for END, etc.)
- ✅ Expandable rows with chevron icons
- ✅ Search box and filter dropdown

**If showing plain text instead:**
- EventLog component not rendering
- Falling back to raw text display
- Check console for errors

### 3. Test Actions

```bash
# Open: http://localhost:3000

# In browser console, run:
document.querySelector('.agui-main-content')  # Should exist
document.querySelector('.event-log')  # Should exist  
document.getElementById('root').innerHTML  # Check full HTML

# Click "Show weather forecast" chip
# Check console for:
- "AGUIMainContent received widget: {type: 'weather', ...}"
- "WidgetPanel rendering with widget: weather"
- "WeatherWidget received data: ..."
```

### 4. Share Console Output

Copy and paste:
1. All WeatherWidget logs
2. All WidgetPanel logs
3. Any React errors (red text)
4. Any warnings (yellow text)

### 5. Check Network Tab

```
F12 > Network tab > Reload page
Look for:
- index-*.js - Should be 200 OK, ~1.3MB
- index-*.css - Should be 200 OK, ~334KB
```

## Expected vs Actual

### Expected Event Log:
```
┌────────────────────────────────────────────────┐
│ AG-UI Event Stream          50 / 100    🔍 ⚙️ │
├────────────────────────────────────────────────┤
│ ▶ 10:34:45.123  RUN_STARTED  Agent run...     │
│ ▶ 10:34:45.223  STEP_STARTED Step: widget...  │
│ ▼ 10:34:45.323  TOOL_CALL    create_widget    │
│   └─ args: {"type": "weather"}                 │
│ ▶ 10:34:45.423  TOOL_RESULT  {widgetId: ...}  │
└────────────────────────────────────────────────┘
```

### Actual (from screenshot):
```
[object SVGSVGElement]
[object SVGSVGElement]  
TEXT_MESSAGE_CONTENT...
TOOL_CALL_START...
(plain text, not styled)
```

This means EventLog component is NOT rendering - falling back to something else.

## Quick Test

Run this in browser console:
```javascript
// Check if EventLog component exists
const eventLogContainer = document.querySelector('[class*="event"]');
console.log('Event container:', eventLogContainer);

// Check React components
const root = document.getElementById('root');
console.log('Root HTML:', root.innerHTML.substring(0, 500));
```

Share the output!
