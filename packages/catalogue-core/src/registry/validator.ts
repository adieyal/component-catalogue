import type { Registry, ValidationError, ValidationResult } from './types.js';

/**
 * Cross-reference validator for the component registry.
 * Validates relationships between components, scenarios, and examples.
 */

export function validateRegistry(registry: Registry): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

  // Check for duplicate IDs
  const allIds = new Map<string, string[]>();

  for (const [id, component] of registry.components) {
    if (!allIds.has(id)) {
      allIds.set(id, []);
    }
    allIds.get(id)!.push(component.filePath);
  }

  for (const [id, scenario] of registry.scenarios) {
    if (!allIds.has(id)) {
      allIds.set(id, []);
    }
    allIds.get(id)!.push(scenario.filePath);
  }

  for (const [id, example] of registry.examples) {
    if (!allIds.has(id)) {
      allIds.set(id, []);
    }
    allIds.get(id)!.push(example.filePath);
  }

  for (const [id, files] of allIds) {
    if (files.length > 1) {
      errors.push({
        file: files.join(', '),
        path: 'id',
        message: `Duplicate ID "${id}" found in multiple files`,
      });
    }
  }

  // Validate component references
  for (const [id, component] of registry.components) {
    // Check primaryScenarioId exists
    const primaryId = component.playground.primaryScenarioId;
    const hasScenario = component.scenarios.some(s => s.id === primaryId);
    if (!hasScenario) {
      errors.push({
        file: component.filePath,
        path: 'playground.primaryScenarioId',
        message: `Primary scenario "${primaryId}" not found for component "${id}"`,
      });
    }

    // Check parentId exists (for subcomponents)
    if (component.parentId) {
      if (!registry.components.has(component.parentId)) {
        errors.push({
          file: component.filePath,
          path: 'parentId',
          message: `Parent component "${component.parentId}" not found for component "${id}"`,
        });
      }
    }

    // Check subcomponents exist
    if (component.subcomponents) {
      for (const subId of component.subcomponents) {
        if (!registry.components.has(subId)) {
          errors.push({
            file: component.filePath,
            path: 'subcomponents',
            message: `Subcomponent "${subId}" not found for component "${id}"`,
          });
        } else {
          const sub = registry.components.get(subId)!;
          if (sub.parentId !== id) {
            warnings.push({
              file: component.filePath,
              path: 'subcomponents',
              message: `Subcomponent "${subId}" has different parentId "${sub.parentId}" than expected "${id}"`,
            });
          }
        }
      }
    }

    // Check component has at least one scenario
    if (component.scenarios.length === 0) {
      errors.push({
        file: component.filePath,
        path: 'scenarios',
        message: `Component "${id}" has no scenarios`,
      });
    }
  }

  // Validate scenario references
  for (const [id, scenario] of registry.scenarios) {
    if (!registry.components.has(scenario.componentId)) {
      errors.push({
        file: scenario.filePath,
        path: 'componentId',
        message: `Component "${scenario.componentId}" not found for scenario "${id}"`,
      });
    }
  }

  // Validate example references
  for (const [id, example] of registry.examples) {
    if (!registry.components.has(example.componentId)) {
      errors.push({
        file: example.filePath,
        path: 'componentId',
        message: `Component "${example.componentId}" not found for example "${id}"`,
      });
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function formatValidationErrors(result: ValidationResult): string {
  const lines: string[] = [];

  if (result.errors.length > 0) {
    lines.push('Errors:');
    for (const error of result.errors) {
      lines.push(`  ${error.file}: ${error.path}: ${error.message}`);
    }
  }

  if (result.warnings.length > 0) {
    lines.push('Warnings:');
    for (const warning of result.warnings) {
      lines.push(`  ${warning.file}: ${warning.path}: ${warning.message}`);
    }
  }

  return lines.join('\n');
}
