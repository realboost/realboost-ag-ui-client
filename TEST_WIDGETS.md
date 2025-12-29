# Widget Testing Guide

## How to Test Each Widget Type

### 1. Chart Widget (Line Chart)
In the chat, type:
```
Create a line chart showing monthly revenue
```
Expected: Line chart with revenue data displayed in the right panel

### 2. Chart Widget (Bar Chart)
In the chat, type:
```
Show a bar chart of quarterly sales
```
Expected: Bar chart with quarterly sales data

### 3. Chart Widget (Pie Chart)
In the chat, type:
```
Display a pie chart of market share
```
Expected: Pie chart with market share distribution

### 4. Data Table
In the chat, type:
```
Show a table of recent transactions
```
Expected: Sortable, searchable table with transaction data

### Widget Type Test Commands
To test specific widget types (if backend supports them):

**Weather Widget:**
```
Show weather forecast
```

**Poll Widget:**
```
Create a poll about feature preferences
```

**Stats Widget:**
```
Display stats dashboard
```

**Calendar Widget:**
```
Show my calendar events
```

**Table Widget:**
```
Show inventory table
```

## Visual Checklist
- [ ] Header has no gap to content area
- [ ] Widgets use Motif Card components
- [ ] Icons are from Motif icon set
- [ ] Colors match Motif design tokens
- [ ] Responsive layout works
- [ ] All widget types render without errors

## Current Working Widgets in Demo
The current demo includes mock data for:
- ✅ Line charts
- ✅ Bar charts
- ✅ Pie charts
- ✅ Data tables

Additional widgets (weather, poll, stats, calendar, table) are ready and will display when the backend sends appropriate widget data with the correct `type` field.
