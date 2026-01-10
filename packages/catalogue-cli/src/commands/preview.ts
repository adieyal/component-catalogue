/**
 * Preview command - Serve the built catalogue.
 */

import { loadConfig } from '../config/index.js';
import { startPreviewServer } from '../vite/server.js';
import pc from 'picocolors';

export interface PreviewOptions {
  config?: string;
  port?: number;
}

export async function preview(options: PreviewOptions = {}): Promise<void> {
  console.log(pc.cyan('Starting preview server...'));

  try {
    const config = await loadConfig({
      configFile: options.config,
    });

    if (options.port) {
      config.port = options.port;
    }

    await startPreviewServer(config);
  } catch (error) {
    console.error(pc.red('Error starting preview server:'));
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
