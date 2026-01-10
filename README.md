# @clearforest/component-catalogue

LLM-first developer tool for generating Component Catalogues.

## Overview

A framework-agnostic tool for documenting and testing Web Components. Define components and scenarios in JSON, and get:

- Interactive component documentation
- Live playground with property controls
- Visual regression testing with Playwright
- Harness routes for isolated component rendering

## Packages

- `@clearforest/catalogue-core` - Runtime UI shell and rendering engine
- `@clearforest/catalogue-cli` - CLI for development, building, and testing

## Quick Start

```bash
npm install @clearforest/catalogue-cli @clearforest/catalogue-core
```

Create a config file `catalogue.config.ts`:

```typescript
export default {
  name: 'My Components',
  registryDir: './registry',
  componentLoader: () => import('./src/components'),
};
```

Start the dev server:

```bash
npx catalogue dev
```

## Creating Components

```bash
npx catalogue new my-component --title "My Component"
```

This creates:
- `registry/components/my-component/component.json`
- `registry/components/my-component/docs.md`
- `registry/components/my-component/scenarios/default.json`
- `src/components/my-component.ts`

## CLI Commands

| Command | Description |
|---------|-------------|
| `catalogue dev` | Start development server |
| `catalogue build` | Build static site |
| `catalogue preview` | Preview built site |
| `catalogue validate` | Validate registry |
| `catalogue test` | Run visual regression tests |
| `catalogue new <id>` | Create new component |

## Documentation

Full documentation: https://adieyal.github.io/component-catalogue/

## License

MIT
