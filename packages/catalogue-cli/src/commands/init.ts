import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import pc from 'picocolors';

export interface InitOptions {
  name?: string;
  force?: boolean;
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

  console.log(pc.cyan(`\n✓ Component catalogue initialized!\n`));
  console.log(`Next steps:\n`);
  console.log(`  1. Install dependencies:`);
  console.log(pc.gray(`     npm install @clearforest/catalogue-cli @clearforest/catalogue-core\n`));
  console.log(`  2. Start the dev server:`);
  console.log(pc.gray(`     npm run catalogue\n`));
  console.log(`  3. Create your first component:`);
  console.log(pc.gray(`     npx catalogue new my-component\n`));
}
