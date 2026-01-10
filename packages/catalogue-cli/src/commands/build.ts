/**
 * Build command - Build the static catalogue site.
 */

import { loadConfig } from '../config/index.js';
import { buildStatic } from '../vite/server.js';
import pc from 'picocolors';

export interface BuildOptions {
  config?: string;
  outDir?: string;
}

export async function build(options: BuildOptions = {}): Promise<void> {
  console.log(pc.cyan('Building catalogue...'));

  try {
    const config = await loadConfig({
      configFile: options.config,
    });

    if (options.outDir) {
      config.outPath = options.outDir;
    }

    await buildStatic(config);

    console.log(pc.green(`✓ Built to ${config.outPath}`));
  } catch (error) {
    console.error(pc.red('Error building catalogue:'));
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
