/**
 * New command - Scaffold a new component.
 */

import { loadConfig } from '../config/index.js';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import pc from 'picocolors';

export interface NewOptions {
  config?: string;
  title?: string;
  status?: 'stable' | 'beta' | 'deprecated';
  kind?: 'standalone' | 'subcomponent' | 'feature';
}

export async function newComponent(componentId: string, options: NewOptions = {}): Promise<void> {
  if (!componentId) {
    console.error(pc.red('Error: Component ID is required'));
    console.log('Usage: catalogue new <component-id>');
    process.exit(1);
  }

  // Validate component ID format
  if (!/^[a-z][a-z0-9-]*$/.test(componentId)) {
    console.error(pc.red('Error: Component ID must be kebab-case starting with a letter'));
    console.log('Example: my-button, data-table, user-card');
    process.exit(1);
  }

  try {
    const config = await loadConfig({
      configFile: options.config,
    });

    const componentDir = join(config.registryPath, 'components', componentId);
    const scenariosDir = join(componentDir, 'scenarios');

    // Check if component already exists
    if (existsSync(componentDir)) {
      console.error(pc.red(`Error: Component "${componentId}" already exists at ${componentDir}`));
      process.exit(1);
    }

    // Create directories
    mkdirSync(scenariosDir, { recursive: true });

    // Generate custom element name (ensure it has a hyphen)
    const customElement = componentId.includes('-') ? componentId : `x-${componentId}`;

    // Generate title from ID
    const title = options.title || componentId
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');

    const status = options.status || 'beta';
    const kind = options.kind || 'standalone';
    const scenarioId = `${componentId}-default`;

    // Write component.json
    const componentJson = {
      id: componentId,
      title,
      status,
      kind,
      description: `TODO: Add description for ${title}`,
      tags: [],
      exports: {
        customElement,
      },
      playground: {
        primaryScenarioId: scenarioId,
        controls: {
          // Example controls - customize as needed
        },
      },
    };

    writeFileSync(
      join(componentDir, 'component.json'),
      JSON.stringify(componentJson, null, 2) + '\n'
    );

    // Write default scenario
    const scenarioJson = {
      id: scenarioId,
      title: 'Default',
      description: `Default state of ${title}`,
      componentId,
      primary: true,
      render: {
        element: customElement,
        attrs: {},
        slots: {
          default: `${title} content`,
        },
      },
    };

    writeFileSync(
      join(scenariosDir, 'default.json'),
      JSON.stringify(scenarioJson, null, 2) + '\n'
    );

    // Write docs.md
    const docsMd = `# ${title}

TODO: Add description for ${title}.

## Usage

\`\`\`html
<${customElement}>Content</${customElement}>
\`\`\`

## Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| | | | |

## Slots

| Slot | Description |
|------|-------------|
| default | Main content |

## Examples

### Basic

\`\`\`html
<${customElement}>
  Hello World
</${customElement}>
\`\`\`
`;

    writeFileSync(join(componentDir, 'docs.md'), docsMd);

    // Generate component TypeScript template
    const componentTs = `/**
 * ${title} Web Component
 */

export class ${toPascalCase(componentId)} extends HTMLElement {
  static get observedAttributes() {
    return [];
  }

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

  private render() {
    this.shadowRoot!.innerHTML = \`
      <style>
        :host {
          display: block;
        }
      </style>
      <div class="${componentId}">
        <slot></slot>
      </div>
    \`;
  }
}

customElements.define('${customElement}', ${toPascalCase(componentId)});
`;

    // Determine where to put the component source
    const srcDir = join(config.configDir, 'src', 'components');
    if (existsSync(srcDir)) {
      const componentSrcPath = join(srcDir, `${componentId}.ts`);
      if (!existsSync(componentSrcPath)) {
        writeFileSync(componentSrcPath, componentTs);
        console.log(pc.green(`✓ Created ${pc.bold(`src/components/${componentId}.ts`)}`));
        console.log(pc.yellow(`  → Add to src/components/index.ts: export * from './${componentId}.js';`));
      }
    }

    console.log(pc.green(`\n✓ Created component "${componentId}":`));
    console.log(pc.dim(`  ${componentDir}/`));
    console.log(`    ├── component.json`);
    console.log(`    ├── docs.md`);
    console.log(`    └── scenarios/`);
    console.log(`        └── default.json`);

    console.log(pc.cyan('\nNext steps:'));
    console.log(`  1. Edit ${pc.bold('component.json')} to add controls`);
    console.log(`  2. Edit ${pc.bold('docs.md')} to add documentation`);
    console.log(`  3. Add more scenarios in ${pc.bold('scenarios/')}`);
    console.log(`  4. Run ${pc.bold('catalogue validate')} to verify`);
    console.log(`  5. Run ${pc.bold('catalogue dev')} to preview`);

  } catch (error) {
    console.error(pc.red('Error creating component:'));
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}

function toPascalCase(str: string): string {
  return str
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
}
