/**
 * File system registry loader.
 * Reads component, scenario, and example files from disk.
 */

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import type { RawRegistryData } from '@clearforest/catalogue-core';

export interface FileLoaderOptions {
  /** Path to the registry directory */
  registryPath: string;
  /** Base path for relative file paths */
  basePath?: string;
}

/**
 * Load all registry files from disk.
 */
export function loadRegistryFiles(options: FileLoaderOptions): RawRegistryData {
  const { registryPath, basePath = registryPath } = options;

  const components: RawRegistryData['components'] = [];
  const scenarios: RawRegistryData['scenarios'] = [];
  const examples: RawRegistryData['examples'] = [];

  // Load components
  const componentsDir = join(registryPath, 'components');
  if (existsSync(componentsDir)) {
    const componentDirs = readdirSync(componentsDir).filter(name => {
      const path = join(componentsDir, name);
      return statSync(path).isDirectory();
    });

    for (const componentId of componentDirs) {
      const componentDir = join(componentsDir, componentId);
      const componentJsonPath = join(componentDir, 'component.json');

      if (existsSync(componentJsonPath)) {
        try {
          const data = JSON.parse(readFileSync(componentJsonPath, 'utf-8'));
          const filePath = relative(basePath, componentJsonPath);

          // Load docs.md if exists
          let docs: string | undefined;
          const docsPath = join(componentDir, 'docs.md');
          if (existsSync(docsPath)) {
            docs = readFileSync(docsPath, 'utf-8');
          }

          components.push({ filePath, data, docs });
        } catch (error) {
          const err = error instanceof Error ? error.message : 'Unknown error';
          console.error(`Error loading ${componentJsonPath}: ${err}`);
        }
      }

      // Load scenarios for this component
      const scenariosDir = join(componentDir, 'scenarios');
      if (existsSync(scenariosDir)) {
        const scenarioFiles = readdirSync(scenariosDir).filter(name =>
          name.endsWith('.json')
        );

        for (const scenarioFile of scenarioFiles) {
          const scenarioPath = join(scenariosDir, scenarioFile);
          try {
            const data = JSON.parse(readFileSync(scenarioPath, 'utf-8'));
            const filePath = relative(basePath, scenarioPath);
            scenarios.push({ filePath, data });
          } catch (error) {
            const err = error instanceof Error ? error.message : 'Unknown error';
            console.error(`Error loading ${scenarioPath}: ${err}`);
          }
        }
      }
    }
  }

  // Load examples
  const examplesDir = join(registryPath, 'examples');
  if (existsSync(examplesDir)) {
    const exampleFiles = readdirSync(examplesDir).filter(name =>
      name.endsWith('.json')
    );

    for (const exampleFile of exampleFiles) {
      const examplePath = join(examplesDir, exampleFile);
      try {
        const data = JSON.parse(readFileSync(examplePath, 'utf-8'));
        const filePath = relative(basePath, examplePath);
        examples.push({ filePath, data });
      } catch (error) {
        const err = error instanceof Error ? error.message : 'Unknown error';
        console.error(`Error loading ${examplePath}: ${err}`);
      }
    }
  }

  return { components, scenarios, examples };
}

/**
 * Generate a virtual module that exports the registry data.
 */
export function generateRegistryModule(registryPath: string): string {
  const data = loadRegistryFiles({ registryPath });

  return `
// Auto-generated registry data
export const registryData = ${JSON.stringify(data, null, 2)};
`;
}

/**
 * Get list of all registry files for watching.
 */
export function getRegistryWatchPaths(registryPath: string): string[] {
  const paths: string[] = [];

  function walkDir(dir: string) {
    if (!existsSync(dir)) return;

    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      if (entry.isDirectory()) {
        walkDir(fullPath);
      } else if (entry.name.endsWith('.json') || entry.name.endsWith('.md')) {
        paths.push(fullPath);
      }
    }
  }

  walkDir(registryPath);
  return paths;
}
