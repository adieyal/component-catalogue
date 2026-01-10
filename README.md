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

## Installation

> **Note:** npm publishing is not yet available. Install directly from GitHub.

```bash
# Using npm
npm install github:adieyal/component-catalogue

# Using pnpm
pnpm add github:adieyal/component-catalogue

# Pin to a specific commit (recommended)
npm install github:adieyal/component-catalogue#<commit-sha>
```

## Quick Start

```bash
# Create a new directory
mkdir my-components && cd my-components

# Initialize the catalogue (add --with-claude for Claude Code skills)
npx github:adieyal/component-catalogue init --name "My Components"

# Start the dev server
npm run catalogue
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
| `catalogue init` | Initialize new catalogue |
| `catalogue dev` | Start development server |
| `catalogue build` | Build static site |
| `catalogue preview` | Preview built site |
| `catalogue validate` | Validate registry |
| `catalogue test` | Run visual regression tests |
| `catalogue new <id>` | Create new component |

## Demo

**[Live Demo](https://adieyal.github.io/component-catalogue/demo/)** - Try the catalogue with example components.

## Documentation

Full documentation: https://adieyal.github.io/component-catalogue/

## License

MIT
