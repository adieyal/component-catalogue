# Create New Scenario

Add a new scenario to an existing component.

## Arguments

- `$ARGUMENTS` - Format: `<component-id> <scenario-name>` (e.g., `button disabled`)

## Instructions

1. Parse arguments from `$ARGUMENTS`:
   - First word: component ID
   - Remaining words: scenario name
   - If missing, ask the user for component ID and scenario name

2. Verify the component exists at `registry/components/<component-id>/component.json`. If not, list available components and ask user to choose.

3. Generate scenario ID: `<component-id>-<scenario-name-kebab>` (e.g., `button-disabled`)

4. Ask the user:
   - Brief description of this scenario
   - What attributes/properties should be set?
   - What slot content should be shown?
   - Any custom viewport size? (optional)
   - Any custom background color? (optional)

5. Create `registry/components/<component-id>/scenarios/<scenario-name-kebab>.json`:

```json
{
  "id": "<scenario-id>",
  "componentId": "<component-id>",
  "title": "<Scenario Title>",
  "description": "<description>",
  "render": {
    "element": "<component-id>",
    "attributes": {
      // based on user input
    },
    "slots": {
      "default": "<slot content>"
    }
  }
}
```

Include optional fields only if provided:
- `"viewport": { "width": <w>, "height": <h> }`
- `"background": "<color>"`

6. Run `npx catalogue validate` to verify.

7. Tell the user:
   - Scenario created at `registry/components/<id>/scenarios/<name>.json`
   - View it at `http://localhost:5173/#/harness/<scenario-id>`
   - Suggest running `npm run catalogue` to see it
