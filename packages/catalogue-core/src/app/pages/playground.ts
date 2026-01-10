/**
 * Playground page - Live prop editing with controls.
 */

import type { Registry, RegistryComponent, RegistryScenario } from '../../registry/index.js';
import type { RenderNode, ControlSpec } from '../../schemas/index.js';
import { renderNode, updateElement } from '../../render/index.js';
import { createResizer, createBreakpointPresets } from '../../ui/resizer.js';
import { createThemeToggle, initTheme } from '../../ui/theme-toggle.js';
import { createCodePanel, updateCodePanel } from '../../ui/code-panel.js';
import { generateHtml } from '../../playground/codegen.js';
import { createControls } from '../../playground/controls.js';
import { createNavLink } from '../router.js';

export interface PlaygroundPageOptions {
  registry: Registry;
  componentId: string;
  onNavigate: (path: string) => void;
}

export interface PlaygroundPageElements {
  root: HTMLDivElement;
  preview: HTMLDivElement;
  controls: HTMLDivElement;
  codePanel: HTMLDivElement;
}

/**
 * Create the playground page.
 */
export function createPlaygroundPage(options: PlaygroundPageOptions): PlaygroundPageElements | null {
  const { registry, componentId, onNavigate } = options;

  const component = registry.components.get(componentId);
  if (!component) {
    return null;
  }

  // Find the primary scenario
  const primaryScenario = component.scenarios.find(
    s => s.id === component.playground.primaryScenarioId
  );

  if (!primaryScenario) {
    return null;
  }

  // Initialize theme
  initTheme();

  const root = document.createElement('div');
  root.className = 'catalogue-playground';
  root.setAttribute('data-catalogue-root', '');

  // Header
  const header = document.createElement('header');
  header.className = 'catalogue-playground-header';

  // Breadcrumb
  const breadcrumb = document.createElement('nav');
  breadcrumb.className = 'catalogue-breadcrumb';

  const homeLink = createNavLink('/', 'Components');
  homeLink.addEventListener('click', (e) => {
    e.preventDefault();
    onNavigate('/');
  });
  breadcrumb.appendChild(homeLink);

  const sep1 = document.createElement('span');
  sep1.className = 'catalogue-breadcrumb-separator';
  sep1.textContent = '/';
  breadcrumb.appendChild(sep1);

  const componentLink = createNavLink(`/component/${component.id}`, component.title);
  componentLink.addEventListener('click', (e) => {
    e.preventDefault();
    onNavigate(`/component/${component.id}`);
  });
  breadcrumb.appendChild(componentLink);

  const sep2 = document.createElement('span');
  sep2.className = 'catalogue-breadcrumb-separator';
  sep2.textContent = '/';
  breadcrumb.appendChild(sep2);

  const current = document.createElement('span');
  current.className = 'catalogue-breadcrumb-current';
  current.textContent = 'Playground';
  breadcrumb.appendChild(current);

  header.appendChild(breadcrumb);

  // Title and theme toggle
  const titleRow = document.createElement('div');
  titleRow.className = 'catalogue-playground-title-row';

  const title = document.createElement('h1');
  title.textContent = `${component.title} Playground`;
  titleRow.appendChild(title);

  const themeToggle = createThemeToggle();
  titleRow.appendChild(themeToggle);

  header.appendChild(titleRow);
  root.appendChild(header);

  // Main content area
  const main = document.createElement('div');
  main.className = 'catalogue-playground-main';

  // Left side: Preview
  const previewSection = document.createElement('div');
  previewSection.className = 'catalogue-playground-preview-section';

  // Scenario selector (if multiple scenarios)
  if (component.scenarios.length > 1) {
    const scenarioSelector = document.createElement('div');
    scenarioSelector.className = 'catalogue-scenario-selector';

    const label = document.createElement('label');
    label.textContent = 'Scenario: ';

    const select = document.createElement('select');
    select.className = 'catalogue-scenario-select';

    for (const scenario of component.scenarios) {
      const option = document.createElement('option');
      option.value = scenario.id;
      option.textContent = scenario.title;
      if (scenario.id === primaryScenario.id) {
        option.selected = true;
      }
      select.appendChild(option);
    }

    label.appendChild(select);
    scenarioSelector.appendChild(label);
    previewSection.appendChild(scenarioSelector);

    // Handle scenario change
    select.addEventListener('change', () => {
      const selectedScenario = component.scenarios.find(s => s.id === select.value);
      if (selectedScenario) {
        currentRenderNode = structuredClone(selectedScenario.render);
        rerenderPreview();
        updateCode();
      }
    });
  }

  // Breakpoint presets
  const resizer = createResizer({
    initialWidth: '100%',
    initialHeight: '400px',
    onResize: (width, height) => {
      // Update dimension display is handled by resizer
    },
    onFullScreenChange: (isFullScreen) => {
      root.classList.toggle('catalogue-playground-fullscreen', isFullScreen);
    },
  });

  const presets = createBreakpointPresets(resizer);
  previewSection.appendChild(presets);
  previewSection.appendChild(resizer.wrapper);

  main.appendChild(previewSection);

  // Right side: Controls and code
  const sidebar = document.createElement('div');
  sidebar.className = 'catalogue-playground-sidebar';

  // Controls section
  const controlsSection = document.createElement('div');
  controlsSection.className = 'catalogue-playground-controls-section';

  const controlsTitle = document.createElement('h2');
  controlsTitle.textContent = 'Controls';
  controlsSection.appendChild(controlsTitle);

  const controlsContainer = document.createElement('div');
  controlsContainer.className = 'catalogue-controls-container';
  controlsSection.appendChild(controlsContainer);

  sidebar.appendChild(controlsSection);

  // Code panel
  const codeSection = document.createElement('div');
  codeSection.className = 'catalogue-playground-code-section';

  const codePanel = createCodePanel({
    code: generateHtml(primaryScenario.render),
    title: 'HTML',
    collapsible: true,
    collapsed: false,
  });
  codeSection.appendChild(codePanel.wrapper);

  sidebar.appendChild(codeSection);
  main.appendChild(sidebar);
  root.appendChild(main);

  // State
  let currentRenderNode: RenderNode = structuredClone(primaryScenario.render);
  let renderedElement: Element | null = null;

  // Render preview
  const rerenderPreview = () => {
    resizer.content.innerHTML = '';
    try {
      renderedElement = renderNode(currentRenderNode);
      resizer.content.appendChild(renderedElement);
    } catch (err) {
      const error = document.createElement('div');
      error.className = 'catalogue-render-error';
      error.textContent = `Error: ${err instanceof Error ? err.message : 'Unknown error'}`;
      resizer.content.appendChild(error);
      renderedElement = null;
    }
  };

  // Update code panel
  const updateCode = () => {
    const html = generateHtml(currentRenderNode);
    updateCodePanel(codePanel, html);
  };

  // Create controls
  const controls = createControls({
    component,
    values: getInitialControlValues(component, currentRenderNode),
    onChange: (propName, value) => {
      // Update the render node
      if (!currentRenderNode.attrs) {
        currentRenderNode.attrs = {};
      }

      const controlSpec = component.playground.controls[propName];
      if (controlSpec) {
        if (controlSpec.type === 'json') {
          // JSON values go to props
          if (!currentRenderNode.props) {
            currentRenderNode.props = {};
          }
          currentRenderNode.props[propName] = value;
        } else if (controlSpec.type === 'boolean') {
          // Boolean attributes
          if (value) {
            currentRenderNode.attrs[propName] = true;
          } else {
            delete currentRenderNode.attrs[propName];
          }
        } else {
          // String/number attributes
          currentRenderNode.attrs[propName] = value as string | number;
        }
      }

      // Update the rendered element or re-render
      if (renderedElement) {
        updateElement(renderedElement, currentRenderNode.attrs, currentRenderNode.props);
      } else {
        rerenderPreview();
      }

      updateCode();
    },
  });

  controlsContainer.appendChild(controls.container);

  // Initial render
  rerenderPreview();

  return {
    root,
    preview: resizer.content,
    controls: controlsContainer,
    codePanel: codeSection,
  };
}

/**
 * Get initial control values from a render node.
 */
function getInitialControlValues(
  component: RegistryComponent,
  node: RenderNode
): Record<string, unknown> {
  const values: Record<string, unknown> = {};

  for (const [propName, controlSpec] of Object.entries(component.playground.controls)) {
    // Check attrs first
    if (node.attrs && propName in node.attrs) {
      values[propName] = node.attrs[propName];
    }
    // Then props
    else if (node.props && propName in node.props) {
      values[propName] = node.props[propName];
    }
    // Fall back to control default
    else if ('defaultValue' in controlSpec) {
      values[propName] = controlSpec.defaultValue;
    }
  }

  return values;
}

/**
 * Render the playground page into a container.
 */
export function renderPlaygroundPage(
  container: HTMLElement,
  options: PlaygroundPageOptions
): PlaygroundPageElements | null {
  container.innerHTML = '';

  const page = createPlaygroundPage(options);
  if (!page) {
    const notFound = document.createElement('div');
    notFound.className = 'catalogue-not-found';
    notFound.textContent = `Component "${options.componentId}" not found or missing primary scenario`;
    container.appendChild(notFound);
    return null;
  }

  container.appendChild(page.root);
  return page;
}
