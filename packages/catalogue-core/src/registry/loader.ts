import { validateComponent, validateScenario, validateExample } from '../schemas/index.js';
import type { Component, Scenario } from '../schemas/index.js';
import type { Registry, RegistryComponent, RegistryScenario, RegistryExample, ValidationError, CategoriesConfig, CategoryDefinition } from './types.js';

/**
 * Registry loader for the component catalogue.
 * Handles loading and parsing registry data in both dev and build modes.
 */

export interface RawRegistryData {
  components: Array<{
    filePath: string;
    data: unknown;
    docs?: string;
  }>;
  scenarios: Array<{
    filePath: string;
    data: unknown;
  }>;
  examples: Array<{
    filePath: string;
    data: unknown;
  }>;
  categories?: CategoriesConfig;
}

export interface LoadResult {
  registry: Registry;
  errors: ValidationError[];
}

/**
 * Parse and validate raw registry data into a typed Registry.
 */
export function loadRegistry(raw: RawRegistryData): LoadResult {
  const errors: ValidationError[] = [];
  const components = new Map<string, RegistryComponent>();
  const scenarios = new Map<string, RegistryScenario>();
  const examples = new Map<string, RegistryExample>();

  // Parse components
  for (const { filePath, data, docs } of raw.components) {
    const result = validateComponent(data);
    if (!result.success) {
      for (const error of result.errors || []) {
        errors.push({
          file: filePath,
          path: error.path,
          message: error.message,
        });
      }
    } else if (result.data) {
      const component = result.data;
      components.set(component.id, {
        ...component,
        filePath,
        docs,
        scenarios: [],
      });
    }
  }

  // Parse scenarios and link to components
  for (const { filePath, data } of raw.scenarios) {
    const result = validateScenario(data);
    if (!result.success) {
      for (const error of result.errors || []) {
        errors.push({
          file: filePath,
          path: error.path,
          message: error.message,
        });
      }
    } else if (result.data) {
      const scenarioData = result.data;
      const scenario: RegistryScenario = {
        ...scenarioData,
        filePath,
      };
      scenarios.set(scenarioData.id, scenario);

      // Link to component
      const component = components.get(scenarioData.componentId);
      if (component) {
        component.scenarios.push(scenario);
      }
    }
  }

  // Parse examples
  for (const { filePath, data } of raw.examples) {
    const result = validateExample(data);
    if (!result.success) {
      for (const error of result.errors || []) {
        errors.push({
          file: filePath,
          path: error.path,
          message: error.message,
        });
      }
    } else if (result.data) {
      const exampleData = result.data;
      examples.set(exampleData.id, {
        ...exampleData,
        filePath,
      });
    }
  }

  const categories: CategoriesConfig = raw.categories ?? {
    items: [],
    uncategorisedLabel: 'Other',
  };

  return {
    registry: { components, scenarios, examples, categories },
    errors,
  };
}

/**
 * Create an empty registry.
 */
export function createEmptyRegistry(): Registry {
  return {
    components: new Map(),
    scenarios: new Map(),
    examples: new Map(),
    categories: { items: [], uncategorisedLabel: 'Other' },
  };
}

/**
 * Get all standalone components (not subcomponents).
 */
export function getStandaloneComponents(registry: Registry): RegistryComponent[] {
  return Array.from(registry.components.values())
    .filter(c => c.kind !== 'subcomponent');
}

/**
 * Get subcomponents of a component.
 */
export function getSubcomponents(registry: Registry, parentId: string): RegistryComponent[] {
  return Array.from(registry.components.values())
    .filter(c => c.parentId === parentId);
}

/**
 * Search components by query.
 */
export function searchComponents(
  registry: Registry,
  query: string,
  filters?: {
    status?: string[];
    kind?: string[];
    tags?: string[];
  }
): RegistryComponent[] {
  const queryLower = query.toLowerCase();

  return Array.from(registry.components.values())
    .filter(component => {
      // Skip subcomponents in main search
      if (component.kind === 'subcomponent') {
        return false;
      }

      // Text search
      if (query) {
        const matchesId = component.id.toLowerCase().includes(queryLower);
        const matchesTitle = component.title.toLowerCase().includes(queryLower);
        const matchesTags = component.tags?.some(tag =>
          tag.toLowerCase().includes(queryLower)
        );
        const matchesDescription = component.description?.toLowerCase().includes(queryLower);

        if (!matchesId && !matchesTitle && !matchesTags && !matchesDescription) {
          return false;
        }
      }

      // Filter by status
      if (filters?.status?.length && !filters.status.includes(component.status)) {
        return false;
      }

      // Filter by kind
      if (filters?.kind?.length && !filters.kind.includes(component.kind)) {
        return false;
      }

      // Filter by tags
      if (filters?.tags?.length) {
        const hasMatchingTag = component.tags?.some(tag =>
          filters.tags!.includes(tag)
        );
        if (!hasMatchingTag) {
          return false;
        }
      }

      return true;
    });
}

export interface GroupedComponents {
  /** Category definition, or null for uncategorised */
  category: CategoryDefinition | null;
  /** Components in this category */
  components: RegistryComponent[];
}

/**
 * Group standalone components by category.
 */
export function getComponentsByCategory(registry: Registry): GroupedComponents[] {
  const standalone = getStandaloneComponents(registry);
  const categorised = new Map<string, RegistryComponent[]>();
  const uncategorised: RegistryComponent[] = [];

  for (const component of standalone) {
    if (component.category) {
      if (!categorised.has(component.category)) {
        categorised.set(component.category, []);
      }
      categorised.get(component.category)!.push(component);
    } else {
      uncategorised.push(component);
    }
  }

  const result: GroupedComponents[] = [];

  // Add categories in defined order
  for (const cat of registry.categories.items) {
    const components = categorised.get(cat.id) || [];
    if (components.length > 0) {
      result.push({ category: cat, components });
    }
  }

  // Add uncategorised at end
  if (uncategorised.length > 0) {
    result.push({ category: null, components: uncategorised });
  }

  return result;
}
