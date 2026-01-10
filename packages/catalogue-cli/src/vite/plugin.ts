/**
 * Vite plugin for the catalogue.
 * Handles registry loading and hot module replacement.
 */

import type { Plugin, ViteDevServer } from 'vite';
import { loadRegistryFiles, getRegistryWatchPaths } from '../registry/file-loader.js';
import type { ResolvedConfig } from '../config/index.js';

const VIRTUAL_REGISTRY_ID = 'virtual:catalogue-registry';
const RESOLVED_VIRTUAL_REGISTRY_ID = '\0' + VIRTUAL_REGISTRY_ID;

export interface CataloguePluginOptions {
  config: ResolvedConfig;
}

/**
 * Create the catalogue Vite plugin.
 */
export function cataloguePlugin(options: CataloguePluginOptions): Plugin {
  const { config } = options;
  let server: ViteDevServer | undefined;

  return {
    name: 'catalogue',

    configResolved(viteConfig) {
      // Store reference if needed
    },

    configureServer(_server) {
      server = _server;

      // Watch registry files for changes
      const watchPaths = getRegistryWatchPaths(config.registryPath);
      for (const path of watchPaths) {
        server.watcher.add(path);
      }

      // Trigger HMR on registry file changes
      server.watcher.on('change', (file) => {
        if (file.startsWith(config.registryPath)) {
          const module = server!.moduleGraph.getModuleById(RESOLVED_VIRTUAL_REGISTRY_ID);
          if (module) {
            server!.moduleGraph.invalidateModule(module);
            server!.ws.send({
              type: 'full-reload',
              path: '*',
            });
          }
        }
      });
    },

    resolveId(id) {
      if (id === VIRTUAL_REGISTRY_ID) {
        return RESOLVED_VIRTUAL_REGISTRY_ID;
      }
    },

    load(id) {
      if (id === RESOLVED_VIRTUAL_REGISTRY_ID) {
        const data = loadRegistryFiles({ registryPath: config.registryPath });

        // Include categories from config in registry data
        const registryData = {
          ...data,
          categories: config.categories,
        };

        return `
          export const registryData = ${JSON.stringify(registryData)};
          export const config = ${JSON.stringify({
            title: config.title,
            basePath: config.basePath,
          })};
        `;
      }
    },
  };
}

/**
 * Create the HTML template for the catalogue.
 */
export function createHtmlTemplate(config: ResolvedConfig): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${config.title}</title>
  <style>
    * {
      box-sizing: border-box;
    }

    :root {
      --catalogue-bg: #ffffff;
      --catalogue-text: #1a1a1a;
      --catalogue-border: #e5e5e5;
      --catalogue-primary: #3b82f6;
      --catalogue-code-bg: #f5f5f5;
    }

    [data-theme="dark"] {
      --catalogue-bg: #1a1a1a;
      --catalogue-text: #f5f5f5;
      --catalogue-border: #333333;
      --catalogue-primary: #60a5fa;
      --catalogue-code-bg: #2a2a2a;
    }

    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: var(--catalogue-bg);
      color: var(--catalogue-text);
      line-height: 1.5;
    }

    .catalogue-harness-body {
      padding: 0;
      margin: 0;
    }

    #app {
      min-height: 100vh;
    }

    /* Landing page styles */
    .catalogue-landing {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }

    .catalogue-landing-header {
      margin-bottom: 2rem;
    }

    .catalogue-landing-title {
      margin: 0;
      font-size: 2rem;
    }

    .catalogue-landing-controls {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .catalogue-search-input {
      width: 100%;
      padding: 0.75rem 1rem;
      font-size: 1rem;
      border: 1px solid var(--catalogue-border);
      border-radius: 0.5rem;
      background: var(--catalogue-bg);
      color: var(--catalogue-text);
    }

    .catalogue-filters {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .catalogue-filter-group {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .catalogue-filter-label {
      font-weight: 500;
      font-size: 0.875rem;
    }

    .catalogue-filter-option {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      cursor: pointer;
      font-size: 0.875rem;
    }

    .catalogue-component-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .catalogue-component-list--flat {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    }

    .catalogue-expand-toggle {
      padding: 0.5rem 1rem;
      font-size: 0.875rem;
      border: 1px solid var(--catalogue-border);
      border-radius: 0.375rem;
      background: var(--catalogue-bg);
      color: var(--catalogue-text);
      cursor: pointer;
      margin-left: auto;
    }

    .catalogue-expand-toggle:hover {
      background: var(--catalogue-code-bg);
    }

    .catalogue-category-section {
      border: 1px solid var(--catalogue-border);
      border-radius: 0.5rem;
      overflow: hidden;
    }

    .catalogue-category-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 1rem 1.25rem;
      background: var(--catalogue-code-bg);
      cursor: pointer;
      list-style: none;
    }

    .catalogue-category-header::-webkit-details-marker {
      display: none;
    }

    .catalogue-category-header::before {
      content: '▶';
      font-size: 0.75rem;
      transition: transform 0.2s;
    }

    .catalogue-category-section[open] .catalogue-category-header::before {
      transform: rotate(90deg);
    }

    .catalogue-category-label {
      font-weight: 600;
      font-size: 1rem;
    }

    .catalogue-category-count {
      font-size: 0.875rem;
      color: var(--catalogue-text);
      opacity: 0.6;
    }

    .catalogue-category-content {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
      padding: 1.5rem;
    }

    .catalogue-component-card {
      border: 1px solid var(--catalogue-border);
      border-radius: 0.5rem;
      padding: 1.25rem;
      background: var(--catalogue-bg);
    }

    .catalogue-component-card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0.5rem;
    }

    .catalogue-component-card-title {
      margin: 0;
      font-size: 1.125rem;
    }

    .catalogue-component-card-title a {
      color: var(--catalogue-primary);
      text-decoration: none;
    }

    .catalogue-component-card-title a:hover {
      text-decoration: underline;
    }

    .catalogue-status-badge {
      font-size: 0.75rem;
      padding: 0.125rem 0.5rem;
      border-radius: 9999px;
      text-transform: uppercase;
      font-weight: 500;
    }

    .catalogue-status-badge[data-status="stable"] {
      background: #dcfce7;
      color: #166534;
    }

    .catalogue-status-badge[data-status="beta"] {
      background: #fef3c7;
      color: #92400e;
    }

    .catalogue-status-badge[data-status="deprecated"] {
      background: #fee2e2;
      color: #991b1b;
    }

    [data-theme="dark"] .catalogue-status-badge[data-status="stable"] {
      background: #166534;
      color: #dcfce7;
    }

    [data-theme="dark"] .catalogue-status-badge[data-status="beta"] {
      background: #92400e;
      color: #fef3c7;
    }

    [data-theme="dark"] .catalogue-status-badge[data-status="deprecated"] {
      background: #991b1b;
      color: #fee2e2;
    }

    .catalogue-component-card-description {
      margin: 0.5rem 0;
      color: var(--catalogue-text);
      opacity: 0.8;
      font-size: 0.875rem;
    }

    .catalogue-component-card-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
      margin: 0.75rem 0;
    }

    .catalogue-tag {
      font-size: 0.75rem;
      padding: 0.125rem 0.5rem;
      background: var(--catalogue-code-bg);
      border-radius: 0.25rem;
    }

    .catalogue-component-card-meta {
      font-size: 0.75rem;
      color: var(--catalogue-text);
      opacity: 0.6;
    }

    /* Breadcrumb */
    .catalogue-breadcrumb {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1rem;
      font-size: 0.875rem;
    }

    .catalogue-breadcrumb a {
      color: var(--catalogue-primary);
      text-decoration: none;
    }

    .catalogue-breadcrumb a:hover {
      text-decoration: underline;
    }

    .catalogue-breadcrumb-separator {
      color: var(--catalogue-text);
      opacity: 0.5;
    }

    /* Component page */
    .catalogue-component-page {
      max-width: 1200px;
      margin: 0 auto;
      padding: 2rem;
    }

    .catalogue-component-header {
      margin-bottom: 2rem;
    }

    .catalogue-component-title-row {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 0.5rem;
    }

    .catalogue-component-title {
      margin: 0;
      font-size: 1.75rem;
    }

    .catalogue-component-description {
      margin: 0.5rem 0;
      font-size: 1rem;
      opacity: 0.8;
    }

    .catalogue-component-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin: 1rem 0;
    }

    .catalogue-component-actions {
      margin-top: 1rem;
    }

    .catalogue-button {
      display: inline-block;
      padding: 0.5rem 1rem;
      border-radius: 0.375rem;
      text-decoration: none;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      border: none;
    }

    .catalogue-button-primary {
      background: var(--catalogue-primary);
      color: white;
    }

    .catalogue-button-primary:hover {
      opacity: 0.9;
    }

    /* Variants grid */
    .catalogue-variants-section {
      margin-top: 2rem;
    }

    .catalogue-variants-section h2 {
      font-size: 1.25rem;
      margin-bottom: 1rem;
    }

    .catalogue-variants-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 1.5rem;
    }

    .catalogue-scenario-card {
      border: 1px solid var(--catalogue-border);
      border-radius: 0.5rem;
      overflow: hidden;
    }

    .catalogue-scenario-card-primary {
      border-color: var(--catalogue-primary);
    }

    .catalogue-scenario-preview {
      padding: 1.5rem;
      background: var(--catalogue-bg);
      min-height: 100px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .catalogue-scenario-info {
      padding: 1rem;
      border-top: 1px solid var(--catalogue-border);
    }

    .catalogue-scenario-title-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .catalogue-scenario-title {
      margin: 0;
      font-size: 0.875rem;
      font-weight: 500;
    }

    .catalogue-primary-badge {
      font-size: 0.625rem;
      padding: 0.125rem 0.375rem;
      background: var(--catalogue-primary);
      color: white;
      border-radius: 0.25rem;
      text-transform: uppercase;
    }

    .catalogue-scenario-description {
      margin: 0.5rem 0;
      font-size: 0.75rem;
      opacity: 0.7;
    }

    .catalogue-scenario-links {
      margin-top: 0.5rem;
    }

    .catalogue-link {
      font-size: 0.75rem;
      color: var(--catalogue-primary);
      text-decoration: none;
    }

    .catalogue-link:hover {
      text-decoration: underline;
    }

    /* Docs section */
    .catalogue-docs-section {
      margin-top: 2rem;
      padding-top: 2rem;
      border-top: 1px solid var(--catalogue-border);
    }

    .catalogue-docs-section h2 {
      font-size: 1.25rem;
      margin-bottom: 1rem;
    }

    .catalogue-docs-content {
      line-height: 1.7;
    }

    .catalogue-docs-content h1,
    .catalogue-docs-content h2,
    .catalogue-docs-content h3 {
      margin-top: 1.5rem;
      margin-bottom: 0.5rem;
    }

    .catalogue-docs-content pre {
      background: var(--catalogue-code-bg);
      padding: 1rem;
      border-radius: 0.375rem;
      overflow-x: auto;
    }

    .catalogue-docs-content code {
      font-family: ui-monospace, 'SF Mono', Menlo, Monaco, monospace;
      font-size: 0.875em;
    }

    /* Playground */
    .catalogue-playground {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .catalogue-playground-header {
      padding: 1rem 2rem;
      border-bottom: 1px solid var(--catalogue-border);
    }

    .catalogue-playground-title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .catalogue-playground-title-row h1 {
      font-size: 1.25rem;
      margin: 0;
    }

    .catalogue-playground-main {
      display: flex;
      flex: 1;
    }

    .catalogue-playground-preview-section {
      flex: 1;
      padding: 1rem;
      display: flex;
      flex-direction: column;
    }

    .catalogue-scenario-selector {
      margin-bottom: 1rem;
    }

    .catalogue-scenario-select {
      padding: 0.375rem 0.75rem;
      border: 1px solid var(--catalogue-border);
      border-radius: 0.25rem;
      background: var(--catalogue-bg);
      color: var(--catalogue-text);
    }

    .catalogue-playground-sidebar {
      width: 350px;
      border-left: 1px solid var(--catalogue-border);
      display: flex;
      flex-direction: column;
    }

    .catalogue-playground-controls-section {
      padding: 1rem;
      border-bottom: 1px solid var(--catalogue-border);
    }

    .catalogue-playground-controls-section h2 {
      font-size: 0.875rem;
      margin: 0 0 1rem 0;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      opacity: 0.7;
    }

    .catalogue-playground-code-section {
      flex: 1;
      overflow: auto;
    }

    /* Controls */
    .catalogue-controls {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .catalogue-control {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .catalogue-control-label {
      font-size: 0.75rem;
      font-weight: 500;
    }

    .catalogue-control-input,
    .catalogue-control-select {
      padding: 0.5rem;
      border: 1px solid var(--catalogue-border);
      border-radius: 0.25rem;
      background: var(--catalogue-bg);
      color: var(--catalogue-text);
      font-size: 0.875rem;
    }

    .catalogue-control-checkbox {
      display: flex;
      align-items: center;
    }

    .catalogue-control-radio-group {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .catalogue-control-radio {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.875rem;
      cursor: pointer;
    }

    .catalogue-control-range-wrapper {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .catalogue-control-range {
      flex: 1;
    }

    .catalogue-control-range-value {
      font-size: 0.75rem;
      min-width: 3ch;
      text-align: right;
    }

    .catalogue-control-json {
      width: 100%;
      padding: 0.5rem;
      border: 1px solid var(--catalogue-border);
      border-radius: 0.25rem;
      background: var(--catalogue-bg);
      color: var(--catalogue-text);
      font-family: ui-monospace, monospace;
      font-size: 0.75rem;
      resize: vertical;
    }

    .catalogue-control-json.invalid {
      border-color: #ef4444;
    }

    /* Resizer */
    .catalogue-resizer-wrapper {
      flex: 1;
      display: flex;
      justify-content: center;
      padding: 1rem;
    }

    .catalogue-resizer {
      position: relative;
      border: 1px solid var(--catalogue-border);
      border-radius: 0.25rem;
      background: var(--catalogue-bg);
      overflow: hidden;
    }

    .catalogue-resizer-content {
      width: 100%;
      height: 100%;
      overflow: auto;
      padding: 1rem;
    }

    .catalogue-resizer-handle {
      position: absolute;
      background: transparent;
    }

    .catalogue-resizer-handle-right {
      right: 0;
      top: 0;
      bottom: 0;
      width: 8px;
      cursor: ew-resize;
    }

    .catalogue-resizer-handle-bottom {
      bottom: 0;
      left: 0;
      right: 0;
      height: 8px;
      cursor: ns-resize;
    }

    .catalogue-resizer-handle-corner {
      right: 0;
      bottom: 0;
      width: 16px;
      height: 16px;
      cursor: nwse-resize;
    }

    .catalogue-resizer-dimensions {
      position: absolute;
      bottom: 4px;
      right: 20px;
      font-size: 0.625rem;
      color: var(--catalogue-text);
      opacity: 0.5;
      font-family: ui-monospace, monospace;
    }

    .catalogue-breakpoint-presets {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .catalogue-breakpoint-button {
      padding: 0.25rem 0.5rem;
      font-size: 0.75rem;
      border: 1px solid var(--catalogue-border);
      border-radius: 0.25rem;
      background: var(--catalogue-bg);
      color: var(--catalogue-text);
      cursor: pointer;
    }

    .catalogue-breakpoint-button:hover {
      background: var(--catalogue-code-bg);
    }

    /* Code panel */
    .catalogue-code-panel {
      border-top: 1px solid var(--catalogue-border);
    }

    .catalogue-code-panel-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid var(--catalogue-border);
    }

    .catalogue-code-panel-title {
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .catalogue-code-panel-copy {
      padding: 0.25rem 0.5rem;
      font-size: 0.75rem;
      border: 1px solid var(--catalogue-border);
      border-radius: 0.25rem;
      background: var(--catalogue-bg);
      color: var(--catalogue-text);
      cursor: pointer;
    }

    .catalogue-code-panel-copy.copied {
      background: #22c55e;
      color: white;
      border-color: #22c55e;
    }

    .catalogue-code-panel-content {
      margin: 0;
      padding: 1rem;
      background: var(--catalogue-code-bg);
      overflow-x: auto;
      font-size: 0.75rem;
      line-height: 1.5;
    }

    .catalogue-code-panel-content code {
      font-family: ui-monospace, 'SF Mono', Menlo, Monaco, monospace;
    }

    .catalogue-code-panel[data-collapsed] .catalogue-code-panel-content {
      display: none;
    }

    /* Theme toggle */
    .catalogue-theme-toggle {
      padding: 0.5rem;
      border: 1px solid var(--catalogue-border);
      border-radius: 0.375rem;
      background: var(--catalogue-bg);
      color: var(--catalogue-text);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .catalogue-theme-toggle:hover {
      background: var(--catalogue-code-bg);
    }

    /* Harness */
    .catalogue-harness {
      min-height: 100vh;
    }

    .catalogue-harness-container {
      display: inline-block;
    }

    /* Global header */
    .catalogue-global-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 2rem;
      border-bottom: 1px solid var(--catalogue-border);
      background: var(--catalogue-bg);
    }

    .catalogue-home-link {
      font-weight: 600;
      color: var(--catalogue-text);
      text-decoration: none;
    }

    .catalogue-home-link:hover {
      color: var(--catalogue-primary);
    }

    /* Not found */
    .catalogue-not-found {
      max-width: 600px;
      margin: 4rem auto;
      text-align: center;
      padding: 2rem;
    }

    .catalogue-not-found h1 {
      font-size: 1.5rem;
      margin-bottom: 0.5rem;
    }

    .catalogue-not-found a {
      color: var(--catalogue-primary);
    }

    /* Empty state */
    .catalogue-empty-state {
      grid-column: 1 / -1;
      text-align: center;
      padding: 3rem;
      color: var(--catalogue-text);
      opacity: 0.6;
    }

    /* Subcomponents */
    .catalogue-subcomponents-section {
      margin-top: 2rem;
    }

    .catalogue-subcomponents-section h2 {
      font-size: 1.25rem;
      margin-bottom: 1rem;
    }

    .catalogue-subcomponents-list {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .catalogue-subcomponent-card {
      padding: 1rem;
      border: 1px solid var(--catalogue-border);
      border-radius: 0.375rem;
    }

    .catalogue-subcomponent-card a {
      color: var(--catalogue-primary);
      text-decoration: none;
      font-weight: 500;
    }

    .catalogue-subcomponent-card p {
      margin: 0.5rem 0 0;
      font-size: 0.875rem;
      opacity: 0.7;
    }
  </style>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/@catalogue/entry.ts"></script>
</body>
</html>`;
}
