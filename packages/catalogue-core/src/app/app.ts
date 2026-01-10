/**
 * Main catalogue application.
 * Sets up routing and renders pages based on URL.
 */

import type { Registry } from '../registry/index.js';
import { Router } from './router.js';
import { renderLandingPage } from './pages/landing.js';
import { renderComponentPage } from './pages/component.js';
import { renderPlaygroundPage } from './pages/playground.js';
import { renderHarnessPage } from './pages/harness.js';
import { initTheme, createThemeToggle } from '../ui/theme-toggle.js';

export interface CatalogueAppOptions {
  /** Container element to render into */
  container: HTMLElement;
  /** Registry data */
  registry: Registry;
  /** Optional base path for deployment */
  basePath?: string;
}

export interface CatalogueApp {
  /** The router instance */
  router: Router;
  /** Start the application */
  start: () => void;
  /** Navigate to a path */
  navigate: (path: string) => void;
  /** Current registry */
  registry: Registry;
}

/**
 * Create and initialize the catalogue application.
 */
export function createCatalogueApp(options: CatalogueAppOptions): CatalogueApp {
  const { container, registry, basePath = '' } = options;

  // Initialize theme
  initTheme();

  // Set up router
  const router = new Router({
    basePath,
    root: container,
    onNotFound: (path) => {
      container.innerHTML = '';
      const notFound = document.createElement('div');
      notFound.className = 'catalogue-not-found';
      notFound.innerHTML = `
        <h1>Page Not Found</h1>
        <p>The page "${path}" does not exist.</p>
        <a href="#/">Back to Components</a>
      `;
      container.appendChild(notFound);
    },
  });

  const navigate = (path: string) => {
    router.navigate(path);
  };

  // Landing page
  router.route('/', () => {
    renderLandingPage(container, { registry, onNavigate: navigate });
    addGlobalHeader(container, navigate);
  });

  // Component detail page
  router.route('/component/:componentId', (params) => {
    renderComponentPage(container, {
      registry,
      componentId: params.componentId,
      onNavigate: navigate,
    });
    addGlobalHeader(container, navigate);
  });

  // Playground page
  router.route('/playground/:componentId', (params) => {
    renderPlaygroundPage(container, {
      registry,
      componentId: params.componentId,
      onNavigate: navigate,
    });
  });

  // Harness page (minimal chrome for testing)
  router.route('/harness/:scenarioId', (params, query) => {
    renderHarnessPage(container, {
      registry,
      scenarioId: params.scenarioId,
      query,
    });
  });

  // Example page (same as harness but with different styling)
  router.route('/example/:exampleId', (params, query) => {
    // Examples use the same renderer as scenarios
    const example = registry.examples.get(params.exampleId);
    if (example) {
      renderHarnessPage(container, {
        registry: {
          ...registry,
          scenarios: new Map([[example.id, { ...example, filePath: example.filePath }]]),
        },
        scenarioId: params.exampleId,
        query,
      });
    } else {
      router.navigate('/');
    }
  });

  return {
    router,
    start: () => router.start(),
    navigate,
    registry,
  };
}

/**
 * Add global header with theme toggle to non-harness pages.
 */
function addGlobalHeader(container: HTMLElement, navigate: (path: string) => void): void {
  // Check if we already have a global header
  const existingHeader = container.querySelector('.catalogue-global-header');
  if (existingHeader) {
    return;
  }

  const root = container.querySelector('[data-catalogue-root]');
  if (!root) {
    return;
  }

  const header = document.createElement('div');
  header.className = 'catalogue-global-header';

  const homeLink = document.createElement('a');
  homeLink.href = '#/';
  homeLink.className = 'catalogue-home-link';
  homeLink.textContent = 'Component Catalogue';
  homeLink.addEventListener('click', (e) => {
    e.preventDefault();
    navigate('/');
  });
  header.appendChild(homeLink);

  const themeToggle = createThemeToggle();
  header.appendChild(themeToggle);

  root.insertBefore(header, root.firstChild);
}

/**
 * Mount the catalogue app to the DOM.
 */
export function mountCatalogueApp(
  selector: string,
  registry: Registry,
  options?: Partial<CatalogueAppOptions>
): CatalogueApp {
  const container = document.querySelector<HTMLElement>(selector);
  if (!container) {
    throw new Error(`Container element not found: ${selector}`);
  }

  const app = createCatalogueApp({
    container,
    registry,
    ...options,
  });

  app.start();
  return app;
}
