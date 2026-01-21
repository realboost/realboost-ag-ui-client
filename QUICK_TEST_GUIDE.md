# 🚀 Quick Test Guide - Opportunity Context

## 30-Second Test

```bash
# 1. Ensure servers running
npm run dev

# 2. Open browser
open http://localhost:3000

# 3. Test sequence:
Click 🏘️ → Click 📌 → Click "View Details"
```

**Expected**: Opportunities list → Pinned bar at top → Full summary with properties

---

## 5-Minute Full Test

### Test 1: Show Opportunities (30 seconds)
```
1. Click 🏘️ "Opportunities" button
2. See list of 15 opportunities
3. Each has: name, property, stage badge, pin icon
```
**✓ Pass if**: List appears, pin icons visible

---

### Test 2: Pin Opportunity (30 seconds)
```
1. Find "John & Sarah Smith"
2. Click 📌 pin icon
3. See pinned bar appear at top
```
**✓ Pass if**: Bar shows client name, stage, value, buttons

---

### Test 3: View Details (1 minute)
```
1. Click "View Details" button in pinned bar
2. See full summary widget
3. Scroll to "Properties of Interest" section
```
**✓ Pass if**: 3 properties shown with status badges (toured, scheduled, interested)

---

### Test 4: Context in Messages (1 minute)
```
1. Open DevTools Network tab (F12)
2. Type: "What's the next step?"
3. Find POST request to /agui
4. Check payload
```
**✓ Pass if**: Request includes "opportunity" object with client info

---

### Test 5: Unpin (30 seconds)
```
1. Click X button in pinned bar
2. See bar disappear
3. Pin icon becomes unfilled
```
**✓ Pass if**: Bar disappears, context cleared

---

### Test 6: Natural Language (30 seconds)
```
1. Type: "show my opportunities"
2. Pin any opportunity
3. Type: "show opportunity summary"
```
**✓ Pass if**: Both typed commands work like buttons

---

## Visual Checklist

When pinned bar is showing, you should see:

```
┌─────────────────────────────────────────────────┐
│ 📌  John & Sarah Smith        [negotiation]     │
│     123 Oak Street... | $475,000 | 75% | Jan 15 │
│     [View Details]                          [X]  │
│     • All messages will use this as context     │
└─────────────────────────────────────────────────┘
```

---

## Common Issues

| Issue | Fix |
|-------|-----|
| Button not visible | Hard refresh (Cmd+Shift+R) |
| Pin doesn't work | Check console for errors |
| Bar doesn't appear | Restart dev server |
| No context in requests | Check Network tab for bugs |

---

## Success = All These True

- [x] 🏘️ button visible (first in grid)
- [x] Clicking shows opportunities
- [x] Pin icon clickable
- [x] Pinned bar appears
- [x] "View Details" works
- [x] Properties section visible
- [x] Status badges colored
- [x] Unpin works
- [x] No console errors

---

## Screenshot Checklist

Take these screenshots to verify:

1. **Opportunities Widget** - showing all 15 opportunities
2. **Pinned Bar** - at top of chat with all info
3. **Summary Widget** - full detail view
4. **Properties Section** - 3 properties with badges
5. **Network Request** - showing opportunity context

---

## Debug Commands

```javascript
// In browser console:

// Check if pinned
$r.state.pinnedOpportunity

// Check opportunities loaded
import('./src/data/mockOpportunities.js').then(m => 
  console.log('Count:', m.mockOpportunities.length)
)

// Check for errors
console.clear(); // Then do action and watch
```

---

## Quick Validation

```bash
# Run automated checks
bash scripts/validate-opportunity-context.sh
```

**All 18 checks should pass ✓**

---

## Need Help?

See these files:
- `TEST_OPPORTUNITY_CONTEXT.md` - Detailed test plan
- `VALIDATION_COMPLETE.md` - Full validation results
- `OPPORTUNITY_CONTEXT_COMPLETE.md` - Implementation details

---

## Bottom Line

**Working = These 3 things work:**

1. Click 🏘️ → See opportunities ✓
2. Click 📌 → See pinned bar ✓  
3. Click "View Details" → See properties ✓

If all 3 work, you're done! 🎉
