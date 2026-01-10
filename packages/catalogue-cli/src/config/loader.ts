/**
 * Configuration loader for catalogue.config.ts
 */

import { pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';
import { existsSync } from 'node:fs';
import { validateConfig, type ResolvedConfig, type CatalogueConfig } from './schema.js';

const CONFIG_FILES = [
  'catalogue.config.ts',
  'catalogue.config.js',
  'catalogue.config.mjs',
];

export interface LoadConfigOptions {
  /** Working directory to search for config */
  cwd?: string;
  /** Explicit config file path */
  configFile?: string;
}

/**
 * Load and resolve the catalogue configuration.
 */
export async function loadConfig(options: LoadConfigOptions = {}): Promise<ResolvedConfig> {
  const cwd = options.cwd || process.cwd();
  let configPath: string | undefined;

  if (options.configFile) {
    configPath = resolve(cwd, options.configFile);
    if (!existsSync(configPath)) {
      throw new Error(`Config file not found: ${configPath}`);
    }
  } else {
    // Search for config file
    for (const filename of CONFIG_FILES) {
      const candidate = resolve(cwd, filename);
      if (existsSync(candidate)) {
        configPath = candidate;
        break;
      }
    }
  }

  if (!configPath) {
    throw new Error(
      `No catalogue config found in ${cwd}. ` +
      `Create one of: ${CONFIG_FILES.join(', ')}`
    );
  }

  // Load the config file
  const configUrl = pathToFileURL(configPath).href;
  let rawConfig: unknown;

  try {
    const module = await import(configUrl);
    rawConfig = module.default;
  } catch (error) {
    throw new Error(
      `Failed to load config from ${configPath}: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }

  // Validate the config
  const result = validateConfig(rawConfig);
  if (!result.success) {
    throw new Error(
      `Invalid config in ${configPath}:\n${result.errors.map(e => `  - ${e}`).join('\n')}`
    );
  }

  const config = result.data;
  const configDir = dirname(configPath);

  // Resolve paths
  return {
    ...config,
    configPath,
    configDir,
    registryPath: resolve(configDir, config.registryDir),
    outPath: resolve(configDir, config.outDir),
  };
}

/**
 * Create a default config object.
 */
export function createDefaultConfig(): CatalogueConfig {
  return {
    title: 'Component Catalogue',
    categories: {
      items: [],
      uncategorisedLabel: 'Other',
    },
    registryDir: './registry',
    outDir: './dist/catalogue',
    basePath: '/',
    port: 5173,
    components: {
      entry: './src/components/index.ts',
    },
    playwright: {
      themes: ['light', 'dark'],
      screenshotDir: './screenshots',
    },
  };
}
