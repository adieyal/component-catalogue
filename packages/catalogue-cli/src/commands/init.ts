import { existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import pc from 'picocolors';

export interface InitOptions {
  name?: string;
  force?: boolean;
  withClaude?: boolean;
}

export async function init(options: InitOptions = {}): Promise<void> {
  const cwd = process.cwd();
  const projectName = options.name || 'my-component-catalogue';

  console.log(pc.cyan(`\nInitializing component catalogue...\n`));

  // Check for existing config
  const configFiles = ['catalogue.config.ts', 'catalogue.config.js', 'catalogue.config.mjs'];
  const existingConfig = configFiles.find(f => existsSync(resolve(cwd, f)));

  if (existingConfig && !options.force) {
    console.log(pc.yellow(`Found existing ${existingConfig}. Use --force to overwrite.\n`));
    return;
  }

  // Create directories
  const dirs = [
    'registry/components',
    'registry/examples',
    'src/components',
    'screenshots',
  ];

  for (const dir of dirs) {
    const dirPath = resolve(cwd, dir);
    if (!existsSync(dirPath)) {
      mkdirSync(dirPath, { recursive: true });
      console.log(pc.green(`  Created ${dir}/`));
    }
  }

  // Create catalogue.config.ts
  const configContent = `import type { CatalogueConfig } from '@clearforest/catalogue-cli';

export default {
  name: '${projectName}',
  registryDir: './registry',
  componentLoader: () => import('./src/components/index.js'),
  playwright: {
    breakpoints: [
      { name: 'mobile', width: 375, height: 667 },
      { name: 'tablet', width: 768, height: 1024 },
      { name: 'desktop', width: 1280, height: 800 },
    ],
    themes: ['light', 'dark'],
    screenshotDir: './screenshots',
  },
} satisfies CatalogueConfig;
`;

  writeFileSync(resolve(cwd, 'catalogue.config.ts'), configContent);
  console.log(pc.green(`  Created catalogue.config.ts`));

  // Create src/components/index.ts
  const componentsIndexContent = `// Export your web components here
// Example:
// export * from './button.js';
// export * from './card.js';
`;

  writeFileSync(resolve(cwd, 'src/components/index.ts'), componentsIndexContent);
  console.log(pc.green(`  Created src/components/index.ts`));

  // Create a sample component
  const sampleComponentDir = resolve(cwd, 'registry/components/sample-button');
  mkdirSync(sampleComponentDir, { recursive: true });
  mkdirSync(resolve(sampleComponentDir, 'scenarios'), { recursive: true });

  const componentJson = {
    id: 'sample-button',
    title: 'Sample Button',
    status: 'beta',
    kind: 'standalone',
    description: 'A sample button component to get you started.',
    tags: ['form', 'interactive'],
    playground: {
      primaryScenarioId: 'sample-button-default',
    },
  };

  writeFileSync(
    resolve(sampleComponentDir, 'component.json'),
    JSON.stringify(componentJson, null, 2)
  );

  const docsContent = `# Sample Button

This is a sample button component to help you get started.

## Usage

\`\`\`html
<sample-button variant="primary">Click me</sample-button>
\`\`\`

## Features

- Multiple variants (primary, secondary, outline)
- Disabled state
- Click handling

Delete this component and create your own using \`catalogue new <component-id>\`.
`;

  writeFileSync(resolve(sampleComponentDir, 'docs.md'), docsContent);

  const scenarioJson = {
    id: 'sample-button-default',
    componentId: 'sample-button',
    title: 'Default',
    description: 'Default button appearance',
    render: {
      element: 'sample-button',
      attributes: {
        variant: 'primary',
      },
      slots: {
        default: 'Click me',
      },
    },
  };

  writeFileSync(
    resolve(sampleComponentDir, 'scenarios/default.json'),
    JSON.stringify(scenarioJson, null, 2)
  );

  console.log(pc.green(`  Created sample-button component`));

  // Create sample web component source
  const sampleButtonTs = `export class SampleButton extends HTMLElement {
  static observedAttributes = ['variant', 'disabled'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  get variant() {
    return this.getAttribute('variant') || 'primary';
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }

  render() {
    const styles = \`
      :host {
        display: inline-block;
      }
      button {
        padding: 8px 16px;
        border-radius: 4px;
        border: 2px solid transparent;
        font-size: 14px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
      }
      button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      button.primary {
        background: #3b82f6;
        color: white;
      }
      button.primary:hover:not(:disabled) {
        background: #2563eb;
      }
      button.secondary {
        background: #6b7280;
        color: white;
      }
      button.secondary:hover:not(:disabled) {
        background: #4b5563;
      }
      button.outline {
        background: transparent;
        border-color: #3b82f6;
        color: #3b82f6;
      }
      button.outline:hover:not(:disabled) {
        background: #3b82f6;
        color: white;
      }
    \`;

    this.shadowRoot!.innerHTML = \`
      <style>\${styles}</style>
      <button class="\${this.variant}" \${this.disabled ? 'disabled' : ''}>
        <slot></slot>
      </button>
    \`;
  }
}

customElements.define('sample-button', SampleButton);
`;

  writeFileSync(resolve(cwd, 'src/components/sample-button.ts'), sampleButtonTs);
  console.log(pc.green(`  Created src/components/sample-button.ts`));

  // Update components index
  writeFileSync(
    resolve(cwd, 'src/components/index.ts'),
    `export * from './sample-button.js';\n`
  );

  // Create/update package.json
  const packageJsonPath = resolve(cwd, 'package.json');
  let packageJson: Record<string, unknown> = {};

  if (existsSync(packageJsonPath)) {
    packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
  }

  packageJson.scripts = {
    ...(packageJson.scripts as Record<string, string> || {}),
    'catalogue': 'catalogue dev',
    'catalogue:build': 'catalogue build',
    'catalogue:preview': 'catalogue preview',
    'catalogue:validate': 'catalogue validate',
    'catalogue:test': 'catalogue test',
  };

  writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2) + '\n');
  console.log(pc.green(`  Updated package.json scripts`));

  // Create tsconfig.json if it doesn't exist
  const tsconfigPath = resolve(cwd, 'tsconfig.json');
  if (!existsSync(tsconfigPath)) {
    const tsconfig = {
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'bundler',
        strict: true,
        esModuleInterop: true,
        skipLibCheck: true,
        declaration: true,
        outDir: './dist',
        rootDir: './src',
      },
      include: ['src/**/*', 'catalogue.config.ts'],
      exclude: ['node_modules', 'dist'],
    };

    writeFileSync(tsconfigPath, JSON.stringify(tsconfig, null, 2) + '\n');
    console.log(pc.green(`  Created tsconfig.json`));
  }

  // Create .gitignore additions
  const gitignorePath = resolve(cwd, '.gitignore');
  const gitignoreAdditions = `
# Catalogue
.catalogue-tests/
playwright-report/
test-results/
`;

  if (existsSync(gitignorePath)) {
    const existing = readFileSync(gitignorePath, 'utf-8');
    if (!existing.includes('.catalogue-tests')) {
      writeFileSync(gitignorePath, existing + gitignoreAdditions);
      console.log(pc.green(`  Updated .gitignore`));
    }
  } else {
    writeFileSync(gitignorePath, `node_modules/\ndist/\n${gitignoreAdditions}`);
    console.log(pc.green(`  Created .gitignore`));
  }

  // Install Claude Code skills if requested
  if (options.withClaude) {
    const claudeSkillsDir = resolve(cwd, '.claude/skills');
    mkdirSync(claudeSkillsDir, { recursive: true });

    // Get the package's skills directory
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    const packageSkillsDir = resolve(__dirname, '../../skills');

    if (existsSync(packageSkillsDir)) {
      const skillFiles = readdirSync(packageSkillsDir).filter(f => f.endsWith('.md'));
      for (const file of skillFiles) {
        const content = readFileSync(resolve(packageSkillsDir, file), 'utf-8');
        writeFileSync(resolve(claudeSkillsDir, file), content);
      }
      console.log(pc.green(`  Created .claude/skills/ (${skillFiles.length} skills)`));
    } else {
      // Fallback: embed skills directly
      installEmbeddedSkills(claudeSkillsDir);
      console.log(pc.green(`  Created .claude/skills/`));
    }
  }

  console.log(pc.cyan(`\n✓ Component catalogue initialized!\n`));
  console.log(`Next steps:\n`);
  console.log(`  1. Install dependencies:`);
  console.log(pc.gray(`     npm install @clearforest/catalogue-cli @clearforest/catalogue-core\n`));
  console.log(`  2. Start the dev server:`);
  console.log(pc.gray(`     npm run catalogue\n`));
  console.log(`  3. Create your first component:`);
  console.log(pc.gray(`     npx catalogue new my-component\n`));

  if (options.withClaude) {
    console.log(`  Claude Code skills installed. Available commands:`);
    console.log(pc.gray(`     /new-component <id>     - Create a new component`));
    console.log(pc.gray(`     /new-scenario <id> <name> - Add a scenario`));
    console.log(pc.gray(`     /document-component <id> - Generate docs\n`));
  }
}

function installEmbeddedSkills(skillsDir: string): void {
  const skills: Record<string, string> = {
    'new-component.md': `# Create New Component

Create a new component entry in the catalogue registry.

## Arguments

- \`$ARGUMENTS\` - Component ID (kebab-case, e.g., \`user-avatar\`)

## Instructions

1. Parse the component ID from \`$ARGUMENTS\`. If empty, ask the user for a component ID (must be kebab-case).

2. Derive the component title by converting kebab-case to Title Case (e.g., \`user-avatar\` → \`User Avatar\`).

3. Ask the user:
   - What is the component's purpose/description?
   - What status? (stable, beta, deprecated) - default: beta
   - What kind? (standalone, subcomponent, feature) - default: standalone
   - What tags apply? (e.g., form, layout, navigation, feedback)

4. Create the directory structure:
   - \`registry/components/<id>/\`
   - \`registry/components/<id>/scenarios/\`

5. Create \`registry/components/<id>/component.json\`:

\`\`\`json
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
\`\`\`

6. Create \`registry/components/<id>/docs.md\`:

\`\`\`markdown
# <Component Title>

<description>

## Usage

\\<\\<component-id>>\\</\\<component-id>>

## Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|

## Slots

| Slot | Description |
|------|-------------|
| default | Main content |
\`\`\`

7. Create \`registry/components/<id>/scenarios/default.json\`:

\`\`\`json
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
\`\`\`

8. Create \`src/components/<id>.ts\` with a Web Component class:
   - Class name: PascalCase version of the ID (e.g., \`user-avatar\` → \`UserAvatar\`)
   - Use Shadow DOM with \`mode: 'open'\`
   - Include basic styles and a slot

9. Update \`src/components/index.ts\` to add:
\`\`\`typescript
export * from './<component-id>.js';
\`\`\`

10. Run \`npx catalogue validate\` to verify.

11. Tell the user what was created and suggest:
    - Adding properties to the component
    - Creating more scenarios
    - Updating the docs
`,
    'new-scenario.md': `# Create New Scenario

Add a new scenario to an existing component.

## Arguments

- \`$ARGUMENTS\` - Format: \`<component-id> <scenario-name>\` (e.g., \`button disabled\`)

## Instructions

1. Parse arguments from \`$ARGUMENTS\`:
   - First word: component ID
   - Remaining words: scenario name
   - If missing, ask the user for component ID and scenario name

2. Verify the component exists at \`registry/components/<component-id>/component.json\`. If not, list available components and ask user to choose.

3. Generate scenario ID: \`<component-id>-<scenario-name-kebab>\` (e.g., \`button-disabled\`)

4. Ask the user:
   - Brief description of this scenario
   - What attributes/properties should be set?
   - What slot content should be shown?
   - Any custom viewport size? (optional)
   - Any custom background color? (optional)

5. Create \`registry/components/<component-id>/scenarios/<scenario-name-kebab>.json\`:

\`\`\`json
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
\`\`\`

Include optional fields only if provided:
- \`"viewport": { "width": <w>, "height": <h> }\`
- \`"background": "<color>"\`

6. Run \`npx catalogue validate\` to verify.

7. Tell the user:
   - Scenario created at \`registry/components/<id>/scenarios/<name>.json\`
   - View it at \`http://localhost:5173/#/harness/<scenario-id>\`
   - Suggest running \`npm run catalogue\` to see it
`,
    'document-component.md': `# Document Component

Generate or improve documentation for a component by analyzing its source code.

## Arguments

- \`$ARGUMENTS\` - Component ID (e.g., \`button\`)

## Instructions

1. Parse component ID from \`$ARGUMENTS\`. If empty, list components in \`registry/components/\` and ask user to choose.

2. Read the component source file at \`src/components/<id>.ts\` (or \`.js\`).

3. Analyze the source code to extract:
   - \`static observedAttributes\` → Properties
   - Getter/setter pairs → Properties with types
   - \`<slot>\` elements → Available slots
   - \`this.dispatchEvent()\` calls → Events
   - Any JSDoc comments

4. Read existing docs at \`registry/components/<id>/docs.md\`.

5. Read \`registry/components/<id>/component.json\` for title and description.

6. Generate improved documentation with sections for Usage, Properties, Slots, Events, Examples, and Accessibility.

7. Show the user the generated docs and ask if they want to:
   - Replace existing docs entirely
   - Merge with existing docs
   - Just see the output without saving

8. If saving, write to \`registry/components/<id>/docs.md\`.

9. Suggest creating scenarios for any documented states/variants not yet covered.
`,
  };

  for (const [filename, content] of Object.entries(skills)) {
    writeFileSync(resolve(skillsDir, filename), content);
  }
}
