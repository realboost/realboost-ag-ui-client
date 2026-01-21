# Test Plan: Opportunity Context System

## Prerequisites
- Servers running: `npm run dev`
- Browser open: http://localhost:3000

## Test 1: Show Opportunities Widget ✓

**Steps:**
1. Open http://localhost:3000
2. Look at the widget grid on the right
3. Find "🏘️ Opportunities" button (should be first)
4. Click it OR type "Show my opportunities" in chat

**Expected:**
- Message appears: "Show my opportunities"
- Agent responds: "Here are your current opportunities. Click the pin icon next to any opportunity to set it as your working context:"
- OpportunitySelectionWidget appears showing ~15 opportunities
- Each opportunity card shows:
  - Client initials in avatar
  - Client name
  - Property address
  - Stage badge (colored)
  - Value, close date, probability
  - **Pin icon button** (📌) in top right

**How to verify if working:**
```
1. Check browser console for errors
2. Look for widget with list of opportunities
3. Verify pin icons are visible on each card
```

---

## Test 2: Pin an Opportunity ✓

**Steps:**
1. From Test 1, with opportunities showing
2. Find "John & Sarah Smith" (opp_001)
3. Click the **pin icon** (📌) next to their name
4. Watch the top of the chat panel

**Expected:**
- Pin icon becomes **filled/solid** (active state)
- **PinnedOpportunityBar appears** at very top of chat panel
- Shows:
  - Pin icon (rotated 45deg)
  - "John & Sarah Smith"
  - Stage badge: "negotiation" (orange)
  - Property: "123 Oak Street..."
  - Value: $475,000
  - Probability: 75%
  - Close date
  - "View Details" button
  - "X" unpin button
- At bottom of bar: "All messages will use this opportunity as context"

**How to verify if working:**
```javascript
// In browser console:
console.log('Pinned opportunity:', window.__REACT_DEVTOOLS_GLOBAL_HOOK__);
// Or check React DevTools for App component state.pinnedOpportunity
```

---

## Test 3: View Details (Pinned Bar) ✓

**Steps:**
1. From Test 2, with opportunity pinned
2. Click **"View Details"** button in pinned bar

**Expected:**
- New message appears: "Show me the full opportunity summary with all details and properties of interest for John & Sarah Smith"
- Agent responds: "Here's the complete opportunity summary for John & Sarah Smith, including all properties they've shown interest in:"
- **OpportunitySummaryWidget** displays with:
  - Large client avatar "JS"
  - Client name and stage badge
  - Email and phone (clickable links)
  - 4 metric cards:
    - Property Value: $475,000
    - Probability: 75% (with progress bar)
    - Close Date
    - Estimated Commission
  - **Primary Property** section
  - **Properties of Interest** section (3 properties):
    - Each with address, type, price
    - Status badges: "toured" (blue), "scheduled" (yellow), "interested" (gray)
    - Notes for each
  - Lead source, last contact, commission
  - Notes section
  - Next action (highlighted box)

**How to verify if working:**
```javascript
// Check if widget type is opportunity_summary
// Look for "Properties of Interest" section
// Verify 3 properties are shown
```

---

## Test 4: Context in Messages ✓

**Steps:**
1. From Test 2, with "John & Sarah Smith" pinned
2. Type: "What's the next step?"
3. Check browser DevTools Network tab
4. Find the POST request to `/agui` (or agent endpoint)
5. Examine request payload

**Expected Request Payload:**
```json
{
  "messages": [
    {"role": "user", "content": "What's the next step?"}
  ],
  "threadId": "thread_...",
  "runId": "run_...",
  "history": [...],
  "opportunity": {
    "id": "opp_001",
    "clientName": "John & Sarah Smith",
    "property": "123 Oak Street, Austin TX 78701",
    "stage": "negotiation",
    "value": "$475,000",
    "closeDate": "2025-01-15"
  }
}
```

**How to verify:**
```
1. Open DevTools (F12)
2. Go to Network tab
3. Type message and send
4. Find request to agent
5. Check "Payload" or "Request" tab
6. Verify "opportunity" object is present
```

---

## Test 5: Unpin Opportunity ✓

**Steps:**
1. From Test 2, with opportunity pinned
2. Click **X button** in pinned bar (top right)

**Expected:**
- PinnedOpportunityBar disappears
- Pin icon on opportunity card becomes unfilled/subtle
- Console log: "[App] Unpinned opportunity"
- Next messages will NOT include opportunity context

---

## Test 6: Switch Opportunities ✓

**Steps:**
1. Pin "John & Sarah Smith" (opp_001)
2. Say something: "hello"
3. Pin "Maria Garcia" (opp_002)
4. Say something: "status update"

**Expected:**
- First message includes John's context
- After switching, bar updates to show Maria
- Second message includes Maria's context
- Switching is seamless

---

## Test 7: View Details (Natural Language) ✓

**Steps:**
1. Pin any opportunity (e.g., "Maria Garcia")
2. Type: "show opportunity summary"
3. OR: "show full details"
4. OR: "show properties of interest"

**Expected:**
- Agent recognizes intent
- Shows OpportunitySummaryWidget for pinned opportunity
- Uses correct client name in response

---

## Test 8: Mock Mode vs Real Agent ✓

**Steps:**
1. Toggle "Mock On" in header (beaker icon)
2. Pin opportunity
3. Request details
4. Toggle "Mock Off"
5. Request details again

**Expected:**
- Both modes should work
- Mock mode uses local A2AAgent
- Real mode sends to backend (if connected)
- Both should show opportunity context

---

## Common Issues & Fixes

### Issue: Pin icon not visible
**Fix:** Check if `onPinOpportunity` prop is passed to OpportunitySelectionWidget
```javascript
// In src/components/widgets/index.js
<Component 
  data={widget.data}
  onPinOpportunity={onPinOpportunity}  // ← Must be here
  pinnedOpportunity={pinnedOpportunity}
/>
```

### Issue: Pinned bar doesn't appear
**Fix:** Check if PinnedOpportunityBar is imported and rendered
```javascript
// In App.jsx
import PinnedOpportunityBar from '@/components/PinnedOpportunityBar';

// In render:
{pinnedOpportunity && (
  <PinnedOpportunityBar
    opportunity={pinnedOpportunity}
    onViewDetails={handleViewOpportunityDetails}
    onUnpin={handleUnpinOpportunity}
  />
)}
```

### Issue: Opportunities widget doesn't show
**Fix:** Check agent parsing includes opportunity_selection
```javascript
// In src/agui/agent.js parseIntent():
if (/show.*opportunit|my opportunit/i.test(q)) {
  return { type: 'opportunity_selection' };
}
```

### Issue: Context not in messages
**Fix:** Check handleSend includes opportunity context
```javascript
// In App.jsx handleSend():
const context = {
  history,
  ...(pinnedOpportunity && {
    opportunity: {
      id: pinnedOpportunity.id,
      clientName: pinnedOpportunity.clientName,
      // ...
    }
  })
};
```

### Issue: Summary widget not showing
**Fix:** Check opportunity_summary registered in widgets/index.js
```javascript
import OpportunitySummaryWidget from './OpportunitySummaryWidget';

const widgetComponents = {
  // ...
  opportunity_summary: OpportunitySummaryWidget,
  // ...
};
```

---

## Quick Validation Checklist

Run through this quickly:

- [ ] Click "🏘️ Opportunities" → Shows opportunity list
- [ ] Click pin icon → Pinned bar appears at top
- [ ] Pinned bar shows client name and details
- [ ] Click "View Details" → Shows full summary with properties
- [ ] "Properties of Interest" section visible with 3 properties
- [ ] Status badges show: toured, scheduled, interested
- [ ] Click X → Unpins and bar disappears
- [ ] Type "show my opportunities" → Works
- [ ] Type "show opportunity summary" with pinned → Shows details
- [ ] Browser console has no errors

---

## Manual Console Tests

```javascript
// In browser console (http://localhost:3000):

// 1. Check if PinnedOpportunityBar component exists
document.querySelector('[class*="PinnedOpportunity"]');
// Should return element or null

// 2. Check React state (if React DevTools installed)
$r.state.pinnedOpportunity
// Should show opportunity object if pinned

// 3. Send test message
// Type in chat and check Network tab for context

// 4. Check opportunity data
import('./src/data/mockOpportunities.js').then(m => {
  console.log('Opportunities:', m.mockOpportunities.length);
  console.log('First:', m.mockOpportunities[0]);
});
```

---

## Expected Results Summary

| Test | What to See | Status |
|------|-------------|--------|
| Show Opportunities | Widget with 15 opportunities, pin icons visible | ✓ |
| Pin Opportunity | Bar appears at top, pin icon filled | ✓ |
| View Details | Full summary widget with properties section | ✓ |
| Context in Messages | Opportunity object in request payload | ✓ |
| Unpin | Bar disappears, pin icon unfilled | ✓ |
| Switch | Context updates, bar changes | ✓ |
| Natural Language | "show summary" works when pinned | ✓ |
| Mock Mode | Works in both mock and real mode | ✓ |

---

## If Tests Fail

1. **Check Browser Console** for JavaScript errors
2. **Check Network Tab** for failed requests
3. **Restart Vite** (sometimes HMR doesn't pick up changes): `npm run cleanup && npm run dev`
4. **Clear Browser Cache** and hard reload (Cmd+Shift+R)
5. **Check File Paths** - all imports use correct paths
6. **Verify Props** - components receive all required props

---

## Success Criteria

✅ All 8 tests pass
✅ No console errors
✅ Smooth pin/unpin transitions
✅ Context visible in network requests
✅ Summary shows properties of interest
✅ UI is responsive and intuitive

Run these tests and report any failures!
