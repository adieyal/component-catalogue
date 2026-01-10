/**
 * Dev command - Start the Vite development server.
 */

import { loadConfig } from '../config/index.js';
import { startDevServer } from '../vite/server.js';
import pc from 'picocolors';

export interface DevOptions {
  config?: string;
  port?: number;
}

export async function dev(options: DevOptions = {}): Promise<void> {
  console.log(pc.cyan('Starting development server...'));

  try {
    const config = await loadConfig({
      configFile: options.config,
    });

    if (options.port) {
      config.port = options.port;
    }

    await startDevServer(config);
  } catch (error) {
    console.error(pc.red('Error starting dev server:'));
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
