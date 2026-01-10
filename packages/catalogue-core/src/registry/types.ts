import type { Component, Scenario } from '../schemas/index.js';

/**
 * Registry types for the component catalogue.
 */

export interface RegistryComponent extends Component {
  /** Path to the component.json file */
  filePath: string;
  /** Parsed docs.md content (if exists) */
  docs?: string;
  /** Scenarios for this component */
  scenarios: RegistryScenario[];
}

export interface RegistryScenario extends Scenario {
  /** Path to the scenario.json file */
  filePath: string;
}

export interface RegistryExample extends Scenario {
  /** Path to the example.json file */
  filePath: string;
}

export interface Registry {
  /** All components indexed by ID */
  components: Map<string, RegistryComponent>;
  /** All scenarios indexed by ID */
  scenarios: Map<string, RegistryScenario>;
  /** All examples indexed by ID */
  examples: Map<string, RegistryExample>;
}

export interface RegistryLoader {
  load(): Promise<Registry>;
}

export interface ValidationError {
  file: string;
  path: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}
