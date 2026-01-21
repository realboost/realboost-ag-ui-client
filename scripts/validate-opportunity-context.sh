#!/bin/bash

echo "🔍 Validating Opportunity Context Implementation..."
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

SUCCESS=0
FAILURES=0

check() {
  if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓${NC} $1"
    ((SUCCESS++))
  else
    echo -e "${RED}✗${NC} $1"
    ((FAILURES++))
  fi
}

# Check 1: PinnedOpportunityBar component exists
test -f src/components/PinnedOpportunityBar.jsx
check "PinnedOpportunityBar.jsx exists"

# Check 2: OpportunitySummaryWidget component exists
test -f src/components/widgets/OpportunitySummaryWidget.jsx
check "OpportunitySummaryWidget.jsx exists"

# Check 3: PinnedOpportunityBar imported in App.jsx
grep -q "import PinnedOpportunityBar" src/App.jsx
check "PinnedOpportunityBar imported in App.jsx"

# Check 4: Pinned opportunity state exists
grep -q "pinnedOpportunity" src/App.jsx
check "pinnedOpportunity state in App.jsx"

# Check 5: Pin handler exists
grep -q "handlePinOpportunity" src/App.jsx
check "handlePinOpportunity function exists"

# Check 6: Unpin handler exists
grep -q "handleUnpinOpportunity" src/App.jsx
check "handleUnpinOpportunity function exists"

# Check 7: View details handler exists
grep -q "handleViewOpportunityDetails" src/App.jsx
check "handleViewOpportunityDetails function exists"

# Check 8: PinnedOpportunityBar rendered in JSX
grep -q "<PinnedOpportunityBar" src/App.jsx
check "PinnedOpportunityBar rendered in App.jsx"

# Check 9: Opportunity context in sendMessage
grep -q "opportunity:" src/App.jsx
check "Opportunity context in message payload"

# Check 10: OpportunitySummaryWidget registered
grep -q "opportunity_summary.*OpportunitySummaryWidget" src/components/widgets/index.js
check "OpportunitySummaryWidget registered in index"

# Check 11: Opportunity selection in agent
grep -q "opportunity_selection" src/agui/agent.js
check "opportunity_selection intent in agent"

# Check 12: Opportunity summary in agent
grep -q "opportunity_summary" src/agui/agent.js
check "opportunity_summary intent in agent"

# Check 13: generateOpportunitySummary function
grep -q "generateOpportunitySummary" src/agui/agent.js
check "generateOpportunitySummary function exists"

# Check 14: getOpportunityById import
grep -q "getOpportunityById" src/agui/agent.js
check "getOpportunityById imported in agent"

# Check 15: Opportunities in suggestions
grep -q "Show my opportunities" src/App.jsx
check "Opportunities in suggestion chips"

# Check 16: Pin icon in OpportunitySelectionWidget
grep -q "IconPin" src/components/widgets/OpportunitySelectionWidget.jsx
check "Pin icon in OpportunitySelectionWidget"

# Check 17: onPinOpportunity prop in widget
grep -q "onPinOpportunity" src/components/widgets/OpportunitySelectionWidget.jsx
check "onPinOpportunity prop handling"

# Check 18: Properties of interest in summary widget
grep -q "propertiesOfInterest" src/components/widgets/OpportunitySummaryWidget.jsx
check "Properties of interest in summary widget"

echo ""
echo "================================"
echo -e "Results: ${GREEN}${SUCCESS} passed${NC}, ${RED}${FAILURES} failed${NC}"
echo "================================"

if [ $FAILURES -eq 0 ]; then
  echo -e "${GREEN}🎉 All checks passed!${NC}"
  echo ""
  echo "Next steps:"
  echo "1. Ensure servers are running: npm run dev"
  echo "2. Open http://localhost:3000"
  echo "3. Click 🏘️ Opportunities button"
  echo "4. Click pin icon next to any opportunity"
  echo "5. See pinned bar appear at top of chat"
  echo "6. Click 'View Details' button"
  echo ""
  exit 0
else
  echo -e "${RED}❌ Some checks failed!${NC}"
  echo ""
  echo "Please review the failures above and fix them."
  echo "Refer to TEST_OPPORTUNITY_CONTEXT.md for detailed testing instructions."
  echo ""
  exit 1
fi
