# Widget Display Debugging

## Issue
Widgets not showing in right panel when chat messages are sent.

## Fixes Applied

### 1. Fixed Input Value Capture
**Problem:** `inputValue` was cleared before widget creation, so title was empty.

**Fix:**
```jsx
const currentInput = inputValue; // Capture BEFORE clearing
setInputValue(''); // Clear input
// Later use currentInput for widget title
```

### 2. Fixed Message IDs
**Problem:** Using `messages.length + 1` could cause duplicate IDs.

**Fix:**
```jsx
id: Date.now() // Unique timestamp ID
```

### 3. Added Debug Logging
Added console.log statements to trace widget flow:
- ChatInterface: When creating widget
- AGUIMainContent: When receiving widget
- WidgetPanel: When rendering widget

## Testing Steps

1. **Open browser console** (F12)
2. **Click a suggestion chip** (e.g., "📈 Line Chart")
3. **Click Send**
4. **Watch console logs:**
   ```
   Creating widget: line-chart with callback: true
   Widget data: { type: 'line-chart', title: '...', data: {...} }
   AGUIMainContent received widget: { type: 'line-chart', ... }
   WidgetPanel rendering with widget: { type: 'line-chart', ... }
   Rendering widget type: line-chart
   ```
5. **Widget should appear** on right panel after 1.5 seconds

## Expected Behavior

### Flow:
1. User clicks "📈 Line Chart" → Input fills with query
2. User clicks Send → Message appears in chat (user)
3. After 1.5s → Agent responds + widget created
4. Right panel → Shows line chart

### Visual Check:
- Left: User message (dark, right-aligned)
- Left: Agent message (light, left-aligned) 
- Right: Line chart in MotifCard with title and data

## If Still Not Working

Check these in browser console:

1. **Is callback defined?**
   ```
   Creating widget: line-chart with callback: true ✅
   ```
   If `false`, callback not passed to ChatInterface

2. **Is widget data correct?**
   ```
   Widget data: { type: 'line-chart', title: 'Create...', data: {...} } ✅
   ```
   If empty, data generation failed

3. **Is state updating?**
   ```
   AGUIMainContent received widget: {...} ✅
   ```
   If not logged, state setter not called

4. **Is component rendering?**
   ```
   WidgetPanel rendering with widget: {...} ✅
   Rendering widget type: line-chart ✅
   ```
   If null, state not passed to component

## Manual Test

Try typing directly in console:
```javascript
// Should trigger widget creation
const event = new KeyboardEvent('keypress', { key: 'Enter' });
document.querySelector('motif-input').dispatchEvent(event);
```

## Common Issues

1. **Widget is null** → State not updating
2. **Widget type wrong** → Detection logic failing
3. **No console logs** → Code not executing
4. **Console errors** → Check error messages

---

Build with debug logging: ✅
Ready to test: npm run dev
