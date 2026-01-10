/**
 * Harness page - Minimal view for Playwright visual testing.
 * Renders a single scenario with query param support for theme and dimensions.
 */

import type { Registry, RegistryScenario } from '../../registry/index.js';
import { render } from '../../render/index.js';
import { setTheme, type Theme } from '../../ui/theme-toggle.js';

export interface HarnessPageOptions {
  registry: Registry;
  scenarioId: string;
  query: URLSearchParams;
}

export interface HarnessPageElements {
  root: HTMLDivElement;
  container: HTMLDivElement;
}

/**
 * Create the harness page.
 */
export function createHarnessPage(options: HarnessPageOptions): HarnessPageElements | null {
  const { registry, scenarioId, query } = options;

  const scenario = registry.scenarios.get(scenarioId);
  if (!scenario) {
    return null;
  }

  // Parse query params
  const theme = (query.get('theme') as Theme) || 'light';
  const width = query.get('w') ? parseInt(query.get('w')!, 10) : undefined;
  const height = query.get('h') ? parseInt(query.get('h')!, 10) : undefined;
  const background = query.get('bg') || scenario.background;

  // Apply theme
  setTheme(theme);

  // Create root - minimal chrome
  const root = document.createElement('div');
  root.className = 'catalogue-harness';
  root.setAttribute('data-catalogue-root', '');
  root.setAttribute('data-theme', theme);

  // Container for the component
  const container = document.createElement('div');
  container.className = 'catalogue-harness-container';
  container.setAttribute('data-catalogue-container', '');
  container.setAttribute('data-theme', theme);

  // Apply dimensions if specified
  if (width !== undefined) {
    container.style.width = `${width}px`;
  }
  if (height !== undefined) {
    container.style.height = `${height}px`;
  }
  if (background) {
    container.style.backgroundColor = background;
  }

  // Apply scenario viewport if specified and no query override
  if (!width && !height && scenario.viewport) {
    if (scenario.viewport.width) {
      container.style.width = `${scenario.viewport.width}px`;
    }
    if (scenario.viewport.height) {
      container.style.height = `${scenario.viewport.height}px`;
    }
  }

  // Render the scenario
  try {
    render(scenario.render, { container, clear: true });
  } catch (err) {
    const error = document.createElement('div');
    error.setAttribute('data-catalogue-error', '');
    error.style.cssText = 'color: red; padding: 1em; font-family: monospace;';
    error.textContent = `Render error: ${err instanceof Error ? err.message : 'Unknown error'}`;
    container.appendChild(error);
  }

  root.appendChild(container);

  return {
    root,
    container,
  };
}

/**
 * Render the harness page into a container.
 */
export function renderHarnessPage(
  container: HTMLElement,
  options: HarnessPageOptions
): HarnessPageElements | null {
  container.innerHTML = '';

  // Apply minimal styles for harness
  document.body.classList.add('catalogue-harness-body');

  const page = createHarnessPage(options);
  if (!page) {
    const notFound = document.createElement('div');
    notFound.className = 'catalogue-not-found';
    notFound.setAttribute('data-catalogue-error', '');
    notFound.textContent = `Scenario "${options.scenarioId}" not found`;
    container.appendChild(notFound);
    return null;
  }

  container.appendChild(page.root);
  return page;
}

/**
 * Get harness URL for a scenario.
 */
export function getHarnessUrl(
  scenarioId: string,
  options?: {
    theme?: Theme;
    width?: number;
    height?: number;
    background?: string;
  }
): string {
  const params = new URLSearchParams();

  if (options?.theme) {
    params.set('theme', options.theme);
  }
  if (options?.width !== undefined) {
    params.set('w', String(options.width));
  }
  if (options?.height !== undefined) {
    params.set('h', String(options.height));
  }
  if (options?.background) {
    params.set('bg', options.background);
  }

  const queryString = params.toString();
  return `/harness/${scenarioId}${queryString ? `?${queryString}` : ''}`;
}

/**
 * Generate all harness URLs for a registry (for Playwright test generation).
 */
export function getAllHarnessUrls(
  registry: Registry,
  breakpoints?: Array<{ width: number; height: number }>
): Array<{
  scenarioId: string;
  componentId: string;
  url: string;
  theme: Theme;
  width?: number;
  height?: number;
}> {
  const urls: Array<{
    scenarioId: string;
    componentId: string;
    url: string;
    theme: Theme;
    width?: number;
    height?: number;
  }> = [];

  const themes: Theme[] = ['light', 'dark'];
  const defaultBreakpoints = breakpoints || [
    { width: 375, height: 667 },  // Mobile
    { width: 1024, height: 768 }, // Desktop
  ];

  for (const [scenarioId, scenario] of registry.scenarios) {
    // Basic URLs (no specific dimensions)
    for (const theme of themes) {
      urls.push({
        scenarioId,
        componentId: scenario.componentId,
        url: getHarnessUrl(scenarioId, { theme }),
        theme,
      });
    }

    // Breakpoint URLs
    for (const bp of defaultBreakpoints) {
      for (const theme of themes) {
        urls.push({
          scenarioId,
          componentId: scenario.componentId,
          url: getHarnessUrl(scenarioId, {
            theme,
            width: bp.width,
            height: bp.height,
          }),
          theme,
          width: bp.width,
          height: bp.height,
        });
      }
    }
  }

  return urls;
}
