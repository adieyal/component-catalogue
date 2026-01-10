---
layout: default
title: Installation
---

# Installation

## Requirements

- Node.js 23.0.0 or higher
- pnpm, npm, or yarn

## Install Packages

```bash
# Using pnpm
pnpm add @clearforest/catalogue-cli @clearforest/catalogue-core

# Using npm
npm install @clearforest/catalogue-cli @clearforest/catalogue-core

# Using yarn
yarn add @clearforest/catalogue-cli @clearforest/catalogue-core
```

## Create Configuration

Create `catalogue.config.ts` in your project root:

```typescript
export default {
  // Catalogue title (shown in header)
  title: 'My Component Library',

  // Path to registry directory
  registryDir: './registry',

  // Output directory for builds
  outDir: './dist/catalogue',

  // Base path for deployment (e.g., '/docs/')
  basePath: '/',

  // Dev server port
  port: 5173,

  // Component source configuration
  components: {
    entry: './src/components/index.ts',
  },
};
```

## Create Directory Structure

```bash
mkdir -p registry/components
mkdir -p registry/examples
mkdir -p src/components
```

## Create Component Entry Point

Create `src/components/index.ts`:

```typescript
// Export all your web components here
// export * from './my-button.js';
// export * from './my-card.js';
```

## Verify Installation

```bash
# Validate the registry (should show 0 components)
npx catalogue validate

# Start the dev server
npx catalogue dev
```

## Add Scripts to package.json

```json
{
  "scripts": {
    "catalogue:dev": "catalogue dev",
    "catalogue:build": "catalogue build",
    "catalogue:preview": "catalogue preview",
    "catalogue:validate": "catalogue validate",
    "catalogue:test": "catalogue test"
  }
}
```

## Next Steps

- [Create your first component](./creating-components.md)
- [Configure the catalogue](./configuration.md)
- [Learn about scenarios](./scenarios.md)
