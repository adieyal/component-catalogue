export type {
  Registry,
  RegistryComponent,
  RegistryScenario,
  RegistryExample,
  RegistryLoader,
  ValidationError,
  ValidationResult,
  CategoryDefinition,
  CategoriesConfig,
} from './types.js';

export {
  loadRegistry,
  createEmptyRegistry,
  getStandaloneComponents,
  getSubcomponents,
  searchComponents,
  getComponentsByCategory,
  type RawRegistryData,
  type LoadResult,
  type GroupedComponents,
} from './loader.js';

export {
  validateRegistry,
  formatValidationErrors,
} from './validator.js';
