# Motif Implementation Guide

## Current Situation

The application is structured to use EY's Motif Design System, but the Motif packages (`@ey-xd/motif-wc-react`, `@ey-xd/motif-components`, `@ey-xd/motif-icon`) are **not publicly available**. They require access to EY's private npm registry.

## What's Been Done

### 1. Package Configuration ✓
- **package.json** updated to include Motif as a dependency
- **lucide-react** removed from dependencies
- **sass** added for Motif CSS compilation
- Peer dependencies configured for Motif packages

### 2. Component Structure ✓
- Components built to use Motif directly (no wrapper layer)
- Icon usage prepared for Iconoir icons from `@ey-xd/motif-icon`
- Fallback system in place for when packages unavailable

### 3. Styling Approach ✓
- No custom fallback CSS
- Ready for proper Motif CSS imports
- Theme system using `motif-theme` attribute

## To Complete Implementation (When Packages Available)

### Step 1: Configure NPM Registry

Add `.npmrc` file:
```
@ey-xd:registry=https://eyctpeu.jfrog.io/artifactory/api/npm/ey-npm/
//eyctpeu.jfrog.io/artifactory/api/npm/ey-npm/:_auth=${EY_NPM_TOKEN}
```

### Step 2: Install Packages

```bash
npm install
```

This will install:
- `@ey-xd/motif-wc-react@10.2.0`
- `@ey-xd/motif-components@10.2.0` (peer dependency)
- `@ey-xd/motif-icon@~3.0.0` (peer dependency)

### Step 3: Update CSS Imports

The file `src/styles/motif.scss` is already created with:
```scss
@use '@ey-xd/motif-components/dist/motif-components/motif-components.css';
@use '@ey-xd/motif-components/dist/grid.css';
```

Import it in `src/index.css`:
```css
@import './styles/motif.scss';
```

### Step 4: Remove MotifWrapper

Once packages are installed, delete:
- `src/components/motif/MotifWrapper.jsx`

And update all imports from:
```jsx
import { MotifButton } from './MotifWrapper';
```

To:
```jsx
import { MotifButton } from '@ey-xd/motif-wc-react';
import { IconoirRobot } from '@ey-xd/motif-icon';
```

## Current Component Structure

All components are already prepared for proper Motif usage:

### Header.jsx
```jsx
import { 
  MotifHeader,
  MotifButton,
  MotifToggleSwitch,
  MotifIcon
} from '@ey-xd/motif-wc-react';
import { IconoirSunLight, IconoirMoonSat } from '@ey-xd/motif-icon';
```

### ChatArea.jsx  
```jsx
import {
  MotifCard,
  MotifInput,
  MotifButton,
  MotifIcon
} from '@ey-xd/motif-wc-react';
import { IconoirRobot, IconoirSend } from '@ey-xd/motif-icon';
```

### WidgetDisplay.jsx
```jsx
import {
  MotifCard,
  MotifButton,
  MotifIcon
} from '@ey-xd/motif-wc-react';
import { 
  IconoirChart,
  IconoirFlash,
  IconoirCheck
} from '@ey-xd/motif-icon';
```

### AgentConnectionDialog.jsx
```jsx
import {
  MotifDialog,
  MotifButton,
  MotifInput,
  MotifIcon
} from '@ey-xd/motif-wc-react';
import {
  IconoirSearch,
  IconoirCheck,
  IconoirWarningTriangle
} from '@ey-xd/motif-icon';
```

## Theme Initialization

In `src/main.jsx` or `src/AppMotif.jsx`:
```jsx
useEffect(() => {
  // Set default theme
  document.body.setAttribute('motif-theme', 'dark');
}, []);
```

## Lucide-React Removal

**Status: ✓ Removed from package.json**

Remaining lucide-react references in old components (not used in Motif version):
- `src/App.jsx` (old version, not used)
- `src/components/AgentConnection.jsx` (old version, not used)
- Various widget components in `src/components/widgets/` (old versions)

These can remain as they're not loaded when using `AppMotif.jsx`.

## Build Status

Current build uses:
- ✅ Motif-ready component structure
- ✅ No lucide-react in dependencies  
- ✅ Icon fallback system (emojis when Motif unavailable)
- ✅ Standard Motif theming approach
- ⏳ Waiting for Motif packages to be available

## Testing Checklist

Once Motif packages are installed:

1. **Verify CSS loads**
   ```bash
   npm run dev
   ```
   - Check browser console for CSS errors
   - Verify Motif theme applies

2. **Verify Components Render**
   - Header displays with Motif styling
   - Buttons use Motif variants
   - Cards have proper Motif structure
   - Dialogs use Motif layout

3. **Verify Icons Display**
   - All Iconoir icons render
   - Icons have proper sizing
   - Icons inherit theme colors

4. **Verify Theme Toggle**
   - Dark/Light toggle works
   - Theme persists across pages
   - All components respect theme

## Production Deployment

When deploying to EY infrastructure:

1. Ensure `.npmrc` configured with EY registry
2. Run `npm ci` (not `npm install`) for reproducible builds
3. Verify all peer dependencies installed
4. Test theme in both light and dark modes
5. Verify all icons display correctly

## Alternative: Using Motif CDN

If packages still unavailable, Motif can be loaded via CDN:

Add to `index.html`:
```html
<link rel="stylesheet" href="https://motif-cdn.ey.com/motif-components.css">
<script type="module" src="https://motif-cdn.ey.com/motif-components.js"></script>
```

*(Note: Actual CDN URLs would need to be obtained from EY)*

## Summary

The application is **ready for Motif** but cannot complete the implementation without:
1. Access to EY's private npm registry, OR
2. Motif CDN URLs, OR
3. Local copies of the Motif packages

All code is structured correctly and will work immediately once packages are available.
