export type {
  Registry,
  RegistryComponent,
  RegistryScenario,
  RegistryExample,
  RegistryLoader,
  ValidationError,
  ValidationResult,
} from './types.js';

export {
  loadRegistry,
  createEmptyRegistry,
  getStandaloneComponents,
  getSubcomponents,
  searchComponents,
  type RawRegistryData,
  type LoadResult,
} from './loader.js';

export {
  validateRegistry,
  formatValidationErrors,
} from './validator.js';
