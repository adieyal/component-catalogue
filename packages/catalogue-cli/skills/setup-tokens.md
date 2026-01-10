# Setup Design Tokens

Configure design tokens for the catalogue so components render with correct styling.

## Arguments

- `$ARGUMENTS` - Optional: path to tokens file (e.g., `src/tokens/tokens.css`)

## Instructions

### Step 1: Identify Token Source

If `$ARGUMENTS` provided, use that path. Otherwise, search for:
- `**/tokens.css`, `**/tokens*.css`
- `**/variables.css`, `**/vars.css`
- `**/theme.css`, `**/themes/*.css`
- `**/design-tokens.json`, `**/tokens.json`

Ask user to confirm or provide the correct path.

### Step 2: Determine Token Format

Identify the format:
- **CSS Variables**: `:root { --color-primary: #3b82f6; }`
- **JSON Tokens**: `{ "color": { "primary": { "value": "#3b82f6" } } }`
- **SCSS Variables**: `$color-primary: #3b82f6;`

For JSON/SCSS, ask if there's a build step that compiles to CSS.

### Step 3: Identify Themes

Check for multiple theme files or theme selectors:
- Separate files: `tokens-light.css`, `tokens-dark.css`
- Selectors: `[data-theme="dark"]`, `.dark-theme`, `:root.dark`
- Media query: `@media (prefers-color-scheme: dark)`

List discovered themes to user.

### Step 4: Update Configuration

Update `catalogue.config.ts` with token configuration:

**Single theme (light only):**
```typescript
export default {
  // ...
  themes: {
    tokenCss: './src/tokens/tokens.css',
  }
}
```

**Multiple themes:**
```typescript
export default {
  // ...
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

**Multiple token sets (brands/projects):**
```typescript
export default {
  // ...
  themes: {
    tokenSets: {
      brandA: { light: './tokens/brand-a-light.css', dark: './tokens/brand-a-dark.css' },
      brandB: { light: './tokens/brand-b-light.css', dark: './tokens/brand-b-dark.css' },
    },
    defaultTokenSet: 'brandA',
    defaultTheme: 'light',
  }
}
```

### Step 5: Scope Decision

Ask user which model to use:

**Model A - Global tokens (recommended for most):**
- Tokens apply to entire document
- Catalogue chrome and components share variables
- Simplest setup

**Model B - Scoped tokens:**
- Tokens apply only inside preview frame
- Prevents token names from affecting catalogue UI
- Better if tokens use generic names (`--text`, `--bg`)

For Model B, ensure preview frame has isolation:
```css
.preview-frame {
  container-type: inline-size;
  /* tokens scoped here */
}
```

### Step 6: Container Query Setup

Since the catalogue resizes the preview container (not viewport), recommend:

```css
.preview-frame {
  container-type: inline-size;
}
```

Tell user: "Components should use `@container` queries for internal responsiveness, not `@media` queries. Media queries test viewport; container queries test the actual embedding context."

Suggest semantic container breakpoints:
```css
/* Document these in your design system */
/* --cq-sm: 420px */
/* --cq-md: 640px */
/* --cq-lg: 960px */
```

### Step 7: Verify Setup

1. Run `npx catalogue dev`
2. Check that components render with correct colors, typography, spacing
3. Toggle themes (if multiple) and verify switching works
4. Resize preview frame and verify container queries respond

### Step 8: Document Tokens (Optional)

If user wants a tokens documentation page, suggest:
- Generate from source (don't hand-maintain)
- Show color palette swatches
- Typography scale examples
- Spacing scale visualization
- Semantic token reference

### Report to User

Summarize:
- Token files configured: X
- Themes available: [light, dark, ...]
- Token sets (if multiple): [brandA, brandB, ...]
- Container query setup: enabled/disabled
- Any warnings or manual steps needed
