/**
 * Validate command - Validate the registry.
 */

import { loadConfig } from '../config/index.js';
import { loadRegistryFiles } from '../registry/file-loader.js';
import { loadRegistry, validateRegistry, formatValidationErrors } from '@clearforest/catalogue-core';
import pc from 'picocolors';

export interface ValidateOptions {
  config?: string;
}

export async function validate(options: ValidateOptions = {}): Promise<void> {
  console.log(pc.cyan('Validating registry...'));

  try {
    const config = await loadConfig({
      configFile: options.config,
    });

    // Load registry files
    const rawData = loadRegistryFiles({ registryPath: config.registryPath });

    // Parse and validate individual files
    const { registry, errors: parseErrors } = loadRegistry(rawData);

    if (parseErrors.length > 0) {
      console.log(pc.red('\nSchema validation errors:'));
      for (const error of parseErrors) {
        console.log(pc.red(`  ${error.file}: ${error.path}: ${error.message}`));
      }
    }

    // Cross-reference validation
    const crossRefResult = validateRegistry(registry);

    if (!crossRefResult.valid) {
      console.log(pc.red('\nCross-reference validation errors:'));
      console.log(formatValidationErrors(crossRefResult));
    }

    if (crossRefResult.warnings.length > 0) {
      console.log(pc.yellow('\nWarnings:'));
      for (const warning of crossRefResult.warnings) {
        console.log(pc.yellow(`  ${warning.file}: ${warning.path}: ${warning.message}`));
      }
    }

    // Summary
    const componentCount = registry.components.size;
    const scenarioCount = registry.scenarios.size;
    const exampleCount = registry.examples.size;

    console.log('');
    console.log(pc.dim(`Found ${componentCount} component(s), ${scenarioCount} scenario(s), ${exampleCount} example(s)`));

    if (parseErrors.length > 0 || !crossRefResult.valid) {
      console.log(pc.red('\n✗ Validation failed'));
      process.exit(1);
    }

    console.log(pc.green('\n✓ Registry is valid'));
  } catch (error) {
    console.error(pc.red('Error validating registry:'));
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
