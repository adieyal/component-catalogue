# Migrate Existing Component Library

Guide migration of an existing component library to use the catalogue.

## Arguments

- `$ARGUMENTS` - Optional: path to components directory (e.g., `src/components`)

## Instructions

Follow this phased approach. Do NOT try to "port everything" at once.

### Phase 1: Assess the Library

1. If `$ARGUMENTS` provided, scan that directory. Otherwise, look for common patterns:
   - `src/components/`
   - `lib/components/`
   - `packages/*/src/`

2. List all components found (custom elements, web components, or framework components).

3. Check how components are currently registered:
   - Side-effect registration on import?
   - Manual `customElements.define()` calls?
   - Framework-specific registration?

4. Check for existing:
   - Design tokens (CSS variables, JSON tokens, SCSS)
   - Theme support (light/dark)
   - Documentation (README, Storybook, etc.)
   - Demo pages

5. Report findings to user before proceeding.

### Phase 2: Create Registration Entrypoint

Create `src/register-all.ts` (or similar) that imports all components:

```typescript
// Auto-generated component registration
import './components/button/button';
import './components/card/card';
// ... etc
```

If components are already side-effect registered:
```typescript
export * from './components/button';
export * from './components/card';
```

Update `catalogue.config.ts` to point to this entrypoint.

### Phase 3: Generate Seed Registry

For EACH component, create minimal registry files:

1. `registry/components/<id>/component.json`:
```json
{
  "id": "<kebab-case-id>",
  "title": "<Title Case>",
  "status": "beta",
  "kind": "standalone",
  "description": "<from existing docs or infer from code>",
  "tags": [],
  "playground": {
    "primaryScenarioId": "<id>-default"
  }
}
```

2. `registry/components/<id>/scenarios/default.json`:
```json
{
  "id": "<id>-default",
  "componentId": "<id>",
  "title": "Default",
  "description": "Primary appearance",
  "render": {
    "element": "<element-tag-name>",
    "slots": {
      "default": "Content"
    }
  }
}
```

3. `registry/components/<id>/docs.md`:
```markdown
# <Title>

<existing description or TODO>

## Usage

\`\`\`html
<<element-tag>></<element-tag>>
\`\`\`
```

### Phase 4: Wire Up Design Tokens

Ask user about their token setup:
- CSS variables in a .css file?
- JSON/YAML tokens compiled to CSS?
- SCSS variables?
- Multiple themes (light/dark)?

Update `catalogue.config.ts`:

```typescript
export default {
  // ...existing config
  themes: {
    default: 'light',
    available: ['light', 'dark'],
    tokenCss: {
      light: './src/tokens/tokens-light.css',
      dark: './src/tokens/tokens-dark.css',
    }
  }
}
```

Ensure the catalogue shell loads tokens at the root level so components inherit CSS variables.

### Phase 5: Add Critical Variants

For each component, add 2-5 scenarios max covering:
- Default/primary state
- Disabled/loading (if applicable)
- Dense case (long labels, overflow)
- Responsive stress (narrow container)
- Dark mode variant

Do NOT create scenarios for every prop combination.

### Phase 6: Establish Hierarchy

Review components and set appropriate `kind`:
- `standalone` - User-facing, top-level components
- `subcomponent` - Internal pieces (add `parentId`)
- `feature` - Complex composites (or use Examples instead)

### Phase 7: Validate and Test

Run:
```bash
npx catalogue validate
npx catalogue dev
```

Verify:
- All components render in harness
- Tokens apply correctly
- No console errors

### Migration Tips

**Components requiring app context (stores/router/i18n):**
- Create wrapper scenarios that provide context
- Keep wrappers shared and few

**Components that fetch data:**
- Add prop to accept data directly
- Or create "static mode" scenarios
- Scenarios must NOT make network calls

**CSS/theme dependencies:**
- Load same global CSS the app uses
- Otherwise screenshots won't match reality

**Container queries vs media queries:**
- Recommend container queries for component internals
- The catalogue resizer tests container width, not viewport
- Set `container-type: inline-size` on preview frame

### What "Done" Looks Like

- [ ] Every component has a primary scenario
- [ ] Key components have 3-5 variants
- [ ] Playground works for top 20% of components
- [ ] CI catches visual regressions
- [ ] Old demo pages can be deleted

### Report to User

After migration, summarize:
- Components migrated: X
- Scenarios created: Y
- Components needing manual attention (complex setup, network deps, etc.)
- Suggested next steps
