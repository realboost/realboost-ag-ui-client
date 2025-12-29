# Complete Motif Rebuild Plan

## Current Issues

1. **Motif not loading** - Packages in optionalDependencies, CSS not imported
2. **lucide-react still installed** - Should be removed completely
3. **MotifWrapper approach wrong** - Should use actual Motif packages directly
4. **No Motif CSS** - Missing `@ey-xd/motif-components` CSS imports

## Correct Motif Approach (from starter kit)

### 1. Package Structure
```json
{
  "dependencies": {
    "@ey-xd/motif-wc-react": "^10.2.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "peerDependencies": {
    "@ey-xd/motif-components": "10.2.0",
    "@ey-xd/motif-icon": "~3.0.0"
  }
}
```

### 2. CSS Imports
Create `src/styles/motif.scss`:
```scss
@use '@ey-xd/motif-components/dist/motif-components/motif-components.css';
@use '@ey-xd/motif-components/dist/grid.css';
```

### 3. Direct Component Usage
```jsx
import { MotifButton, MotifCard } from '@ey-xd/motif-wc-react';
import { IconoirRobot, IconoirUser } from '@ey-xd/motif-icon';

// Use directly - no wrapper needed!
<MotifButton variant="primary">Click me</MotifButton>
<MotifIcon src={IconoirRobot} size={24} />
```

### 4. Theme Initialization
```jsx
// In App component or main.jsx
useEffect(() => {
  document.body.setAttribute('motif-theme', 'dark');
}, []);
```

## Rebuild Steps

### Phase 1: Dependencies
1. Move `@ey-xd/motif-wc-react` from optionalDependencies to dependencies
2. Add peerDependencies for `@ey-xd/motif-components` and `@ey-xd/motif-icon`
3. Remove `lucide-react` from dependencies
4. Run `npm install`

### Phase 2: CSS Setup
1. Create `src/styles/motif.scss` with Motif CSS imports
2. Update `src/index.css` to import motif.scss
3. Remove Tailwind if not needed (or keep minimal)

### Phase 3: Remove MotifWrapper
1. Delete `src/components/motif/MotifWrapper.jsx`
2. Update all components to import directly from `@ey-xd/motif-wc-react`
3. Update all icon imports to use `@ey-xd/motif-icon` directly

### Phase 4: Rebuild Components
1. **Header.jsx** - Use real MotifHeader component
2. **ChatArea.jsx** - Use MotifCard, MotifInput, MotifButton
3. **WidgetDisplay.jsx** - Use MotifCard properly
4. **AgentConnectionDialog.jsx** - Use MotifDialog properly
5. **ChatMessage.jsx** - Use Motif icons directly

### Phase 5: Remove Lucide
1. Find all lucide-react imports
2. Replace with Motif icons or remove
3. Verify no lucide references remain

### Phase 6: Test & Verify
1. Build succeeds
2. Motif theme applies
3. All components render properly
4. Icons display correctly

## Files to Delete
- `src/components/motif/MotifWrapper.jsx`
- All fallback CSS files

## Files to Create
- `src/styles/motif.scss` - Motif CSS imports

## Files to Modify
- `package.json` - Fix dependencies
- `src/index.css` - Import Motif CSS
- `src/main.jsx` - Clean initialization
- All component files - Direct Motif imports

## Expected Result

A clean, proper Motif implementation that:
- Loads Motif CSS automatically
- Uses real Motif components
- Has proper theme system
- Uses Iconoir icons
- No fallback wrappers
- No lucide-react
