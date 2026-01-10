# Document Component

Generate or improve documentation for a component by analyzing its source code.

## Arguments

- `$ARGUMENTS` - Component ID (e.g., `button`)

## Instructions

1. Parse component ID from `$ARGUMENTS`. If empty, list components in `registry/components/` and ask user to choose.

2. Read the component source file at `src/components/<id>.ts` (or `.js`).

3. Analyze the source code to extract:
   - `static observedAttributes` → Properties
   - Getter/setter pairs → Properties with types
   - `<slot>` elements → Available slots
   - `this.dispatchEvent()` calls → Events
   - Any JSDoc comments

4. Read existing docs at `registry/components/<id>/docs.md`.

5. Read `registry/components/<id>/component.json` for title and description.

6. Generate improved documentation:

```markdown
# <Component Title>

<description from component.json>

## Usage

\`\`\`html
<<component-id> [key-attributes]>
  [typical slot content]
</<component-id>>
\`\`\`

## Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| <attr> | <type> | <default> | <description> |

## Slots

| Slot | Description |
|------|-------------|
| <name> | <description> |

## Events

| Event | Detail | Description |
|-------|--------|-------------|
| <name> | <type> | <description> |

## Examples

### <Example Name>

\`\`\`html
<example code>
\`\`\`

## Accessibility

<accessibility notes based on component type>

## See Also

- [Related Component](./related.md)
```

7. Show the user the generated docs and ask if they want to:
   - Replace existing docs entirely
   - Merge with existing docs
   - Just see the output without saving

8. If saving, write to `registry/components/<id>/docs.md`.

9. Suggest creating scenarios for any documented states/variants not yet covered.
