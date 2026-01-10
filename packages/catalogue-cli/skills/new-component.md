# Create New Component

Create a new component entry in the catalogue registry.

## Arguments

- `$ARGUMENTS` - Component ID (kebab-case, e.g., `user-avatar`)

## Instructions

1. Parse the component ID from `$ARGUMENTS`. If empty, ask the user for a component ID (must be kebab-case).

2. Derive the component title by converting kebab-case to Title Case (e.g., `user-avatar` → `User Avatar`).

3. Ask the user:
   - What is the component's purpose/description?
   - What status? (stable, beta, deprecated) - default: beta
   - What kind? (standalone, subcomponent, feature) - default: standalone
   - What tags apply? (e.g., form, layout, navigation, feedback)

4. Create the directory structure:
   - `registry/components/<id>/`
   - `registry/components/<id>/scenarios/`

5. Create `registry/components/<id>/component.json`:

```json
{
  "id": "<component-id>",
  "title": "<Component Title>",
  "status": "<status>",
  "kind": "<kind>",
  "description": "<description>",
  "tags": [<tags>],
  "playground": {
    "primaryScenarioId": "<component-id>-default"
  }
}
```

6. Create `registry/components/<id>/docs.md`:

```markdown
# <Component Title>

<description>

## Usage

\`\`\`html
<<component-id>></<component-id>>
\`\`\`

## Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|

## Slots

| Slot | Description |
|------|-------------|
| default | Main content |
```

7. Create `registry/components/<id>/scenarios/default.json`:

```json
{
  "id": "<component-id>-default",
  "componentId": "<component-id>",
  "title": "Default",
  "description": "Default appearance",
  "render": {
    "element": "<component-id>",
    "slots": {
      "default": "Content"
    }
  }
}
```

8. Create `src/components/<id>.ts` with a Web Component class:
   - Class name: PascalCase version of the ID (e.g., `user-avatar` → `UserAvatar`)
   - Use Shadow DOM with `mode: 'open'`
   - Include basic styles and a slot

9. Update `src/components/index.ts` to add:
```typescript
export * from './<component-id>.js';
```

10. Run `npx catalogue validate` to verify.

11. Tell the user what was created and suggest:
    - Adding properties to the component
    - Creating more scenarios
    - Updating the docs
