# Motif Web Components Setup Guide

This project uses EY's Motif Design System with Web Components for React. This guide explains how to set up the required dependencies.

## Prerequisites

You need access to EY's private npm registry for Motif packages.

## Installation Steps

### 1. Configure npm registry access

The project includes a `.npmrc` file with placeholders. You need to replace these with actual credentials:

```
__jfrog_npm_registry_name_ey-xd__:registry=https://__jfrog_npm_registry_url_ey-xd__
//__jfrog_npm_registry_url_ey-xd__:_password=__jfrog_npm_token__
//__jfrog_npm_registry_url_ey-xd__:username=__jfrog_npm_username__
//__jfrog_npm_registry_url_ey-xd__:email=__jfrog_npm_email__
```

Replace the placeholders with:
- `__jfrog_npm_registry_url_ey-xd__`: EY's JFrog Artifactory URL for Motif packages
- `__jfrog_npm_token__`: Your base64-encoded npm token
- `__jfrog_npm_username__`: Your JFrog username
- `__jfrog_npm_email__`: Your email address

### 2. Install dependencies

Once the .npmrc is configured:

```bash
npm install
```

This will install:
- `@ey-xd/motif-wc-react@^10.2.0` - Motif Web Components for React
- `@ey-xd/motif-icon` - Motif icon library (Iconoir-based)

### 3. Using in dev container

If using the provided `.devcontainer`, the setup scripts will handle registry configuration automatically using environment variables:

```bash
# Environment variables needed:
MOTIF_ARTIF_REGISTRY_URL
MOTIF_SERVICE_ACCOUNT
MOTIF_SERVICE_ACCOUNT_PASS
```

## Package Overview

### @ey-xd/motif-wc-react

Motif Web Components wrapped for React. Provides:

- Layout components: `MotifHeader`, `MotifSidebar`, `MotifFooter`
- UI components: `MotifButton`, `MotifCard`, `MotifInput`, `MotifSelect`
- Navigation: `MotifDropdown`, `MotifTabNavigation`, `MotifBreadcrumb`
- Display: `MotifAvatar`, `MotifIcon`, `MotifCarousel`, `MotifDialog`
- Form controls: `MotifToggleSwitch`, `MotifCheckbox`, `MotifRadio`

### @ey-xd/motif-icon

Icon library based on Iconoir. Provides React components for all icons:

```tsx
import { IconoirHomeSimple, IconoirSettings, IconoirUser } from '@ey-xd/motif-icon';
```

## Theming

Motif supports light and dark themes. Set via body attributes:

```tsx
// Light theme
document.body.setAttribute('motif-theme', 'light');
document.body.classList.add('motif-theme-light');

// Dark theme
document.body.setAttribute('motif-theme', 'dark');
document.body.classList.add('motif-theme-dark');
```

## Resources

- [Motif Documentation](https://fabric.ey.com/explore/eydx/content/53504b75-2855-4fab-a836-64b23c3a785e)
- [Storybook (WC React)](https://motif.eyfabric.ey.com/wc-react/latest/storybook/)
- [Figma Design Guidelines](https://www.figma.com/proto/SF5zfzPxtin2eaZMOcxPPZ/Motif-DS-(4.6)---Design-Guidelines)
- [Latest Updates](https://fabric.ey.com/explore/eydx/content/6c82602d-424c-4ee-8cfe-4ba4f8381aee)

## Troubleshooting

### Package not found error

```
npm error 404 Not Found - GET https://registry.npmjs.org/@ey-xd%2fmotif-wc-react
```

**Solution**: Check your `.npmrc` configuration. The `@ey-xd` scope must point to EY's private registry, not the public npm registry.

### Authentication failed

```
npm notice Access token expired or revoked
```

**Solution**: Update your npm token in `.npmrc` or re-authenticate with the JFrog registry.

### Missing peer dependencies

If you see warnings about missing peer dependencies, install them:

```bash
npm install react@^18.3.1 react-dom@^18.3.1
```

## Alternative: Local Development Without Motif

If you don't have registry access yet, you can develop with placeholder components. The project structure is ready for Motif integration - just install the packages when you have access.

The component structure follows Motif patterns, so switching from placeholders to actual Motif components will be straightforward.
