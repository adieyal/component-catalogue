/**
 * Virtual entry module template.
 * This is transformed and served by the Vite plugin.
 */

export const entryTemplate = `
import { loadRegistry, mountCatalogueApp } from '@clearforest/catalogue-core';
import { registryData, config } from 'virtual:catalogue-registry';

// Import consumer's components
import '{{COMPONENTS_ENTRY}}';

// Load and validate the registry
const { registry, errors } = loadRegistry(registryData);

if (errors.length > 0) {
  console.error('Registry validation errors:', errors);
}

// Mount the app
const app = mountCatalogueApp('#app', registry, {
  basePath: config.basePath,
});

// Hot module replacement
if (import.meta.hot) {
  import.meta.hot.accept('virtual:catalogue-registry', (newModule) => {
    if (newModule) {
      window.location.reload();
    }
  });
}
`;
