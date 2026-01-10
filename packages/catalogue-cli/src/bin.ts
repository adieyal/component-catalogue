/**
 * CLI entry point for the catalogue.
 */

import { cac } from 'cac';
import { dev } from './commands/dev.js';
import { build } from './commands/build.js';
import { preview } from './commands/preview.js';
import { validate } from './commands/validate.js';
import { test } from './commands/test.js';
import { newComponent } from './commands/new.js';
import { init } from './commands/init.js';

const cli = cac('catalogue');

cli
  .command('dev', 'Start the development server')
  .option('-c, --config <file>', 'Path to config file')
  .option('-p, --port <port>', 'Port to listen on')
  .action((options) => {
    dev({
      config: options.config,
      port: options.port ? parseInt(options.port, 10) : undefined,
    });
  });

cli
  .command('build', 'Build the static catalogue')
  .option('-c, --config <file>', 'Path to config file')
  .option('-o, --out-dir <dir>', 'Output directory')
  .action((options) => {
    build({
      config: options.config,
      outDir: options.outDir,
    });
  });

cli
  .command('preview', 'Preview the built catalogue')
  .option('-c, --config <file>', 'Path to config file')
  .option('-p, --port <port>', 'Port to listen on')
  .action((options) => {
    preview({
      config: options.config,
      port: options.port ? parseInt(options.port, 10) : undefined,
    });
  });

cli
  .command('validate', 'Validate the component registry')
  .option('-c, --config <file>', 'Path to config file')
  .action((options) => {
    validate({
      config: options.config,
    });
  });

cli
  .command('test', 'Run Playwright visual tests')
  .option('-c, --config <file>', 'Path to config file')
  .option('-u, --update', 'Update snapshots')
  .option('--headed', 'Run tests in headed mode')
  .action((options) => {
    test({
      config: options.config,
      update: options.update,
      headed: options.headed,
    });
  });

cli
  .command('new <component-id>', 'Create a new component')
  .option('-c, --config <file>', 'Path to config file')
  .option('-t, --title <title>', 'Component title')
  .option('-s, --status <status>', 'Component status (stable, beta, deprecated)')
  .option('-k, --kind <kind>', 'Component kind (standalone, subcomponent, feature)')
  .action((componentId, options) => {
    newComponent(componentId, {
      config: options.config,
      title: options.title,
      status: options.status,
      kind: options.kind,
    });
  });

cli
  .command('init', 'Initialize a new component catalogue')
  .option('-n, --name <name>', 'Project name')
  .option('-f, --force', 'Overwrite existing files')
  .option('--with-claude', 'Install Claude Code skills')
  .action((options) => {
    init({
      name: options.name,
      force: options.force,
      withClaude: options.withClaude,
    });
  });

cli.help();
cli.version('0.1.0');

cli.parse();
