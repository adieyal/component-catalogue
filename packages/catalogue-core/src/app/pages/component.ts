/**
 * Component detail page - Shows variants, documentation, and hierarchy.
 */

import { marked } from 'marked';
import type { Registry, RegistryComponent, RegistryScenario } from '../../registry/index.js';
import { getSubcomponents } from '../../registry/index.js';
import { render } from '../../render/index.js';
import { createNavLink } from '../router.js';

export interface ComponentPageOptions {
  registry: Registry;
  componentId: string;
  onNavigate: (path: string) => void;
}

export interface ComponentPageElements {
  root: HTMLDivElement;
  header: HTMLElement;
  variantsGrid: HTMLDivElement;
  docsSection: HTMLDivElement | null;
}

/**
 * Create the component detail page.
 */
export function createComponentPage(options: ComponentPageOptions): ComponentPageElements | null {
  const { registry, componentId, onNavigate } = options;

  const component = registry.components.get(componentId);
  if (!component) {
    return null;
  }

  const root = document.createElement('div');
  root.className = 'catalogue-component-page';
  root.setAttribute('data-catalogue-root', '');

  // Breadcrumb
  const breadcrumb = document.createElement('nav');
  breadcrumb.className = 'catalogue-breadcrumb';
  breadcrumb.setAttribute('aria-label', 'Breadcrumb');

  const homeLink = createNavLink('/', 'Components');
  homeLink.addEventListener('click', (e) => {
    e.preventDefault();
    onNavigate('/');
  });
  breadcrumb.appendChild(homeLink);

  const separator = document.createElement('span');
  separator.className = 'catalogue-breadcrumb-separator';
  separator.textContent = '/';
  breadcrumb.appendChild(separator);

  // If subcomponent, show parent link
  if (component.parentId) {
    const parent = registry.components.get(component.parentId);
    if (parent) {
      const parentLink = createNavLink(`/component/${parent.id}`, parent.title);
      parentLink.addEventListener('click', (e) => {
        e.preventDefault();
        onNavigate(`/component/${parent.id}`);
      });
      breadcrumb.appendChild(parentLink);

      const sep2 = document.createElement('span');
      sep2.className = 'catalogue-breadcrumb-separator';
      sep2.textContent = '/';
      breadcrumb.appendChild(sep2);
    }
  }

  const current = document.createElement('span');
  current.className = 'catalogue-breadcrumb-current';
  current.textContent = component.title;
  breadcrumb.appendChild(current);

  root.appendChild(breadcrumb);

  // Header
  const header = document.createElement('header');
  header.className = 'catalogue-component-header';

  const titleRow = document.createElement('div');
  titleRow.className = 'catalogue-component-title-row';

  const title = document.createElement('h1');
  title.className = 'catalogue-component-title';
  title.textContent = component.title;
  titleRow.appendChild(title);

  const badge = document.createElement('span');
  badge.className = 'catalogue-status-badge';
  badge.setAttribute('data-status', component.status);
  badge.textContent = component.status;
  titleRow.appendChild(badge);

  header.appendChild(titleRow);

  if (component.description) {
    const desc = document.createElement('p');
    desc.className = 'catalogue-component-description';
    desc.textContent = component.description;
    header.appendChild(desc);
  }

  // Tags
  if (component.tags && component.tags.length > 0) {
    const tagsContainer = document.createElement('div');
    tagsContainer.className = 'catalogue-component-tags';

    for (const tag of component.tags) {
      const tagEl = document.createElement('span');
      tagEl.className = 'catalogue-tag';
      tagEl.textContent = tag;
      tagsContainer.appendChild(tagEl);
    }

    header.appendChild(tagsContainer);
  }

  // Actions
  const actions = document.createElement('div');
  actions.className = 'catalogue-component-actions';

  const playgroundLink = document.createElement('a');
  playgroundLink.href = `#/playground/${component.id}`;
  playgroundLink.className = 'catalogue-button catalogue-button-primary';
  playgroundLink.textContent = 'Open Playground';
  playgroundLink.addEventListener('click', (e) => {
    e.preventDefault();
    onNavigate(`/playground/${component.id}`);
  });
  actions.appendChild(playgroundLink);

  header.appendChild(actions);
  root.appendChild(header);

  // Subcomponents (if any)
  const subcomponents = getSubcomponents(registry, componentId);
  if (subcomponents.length > 0) {
    const subsSection = document.createElement('section');
    subsSection.className = 'catalogue-subcomponents-section';

    const subsTitle = document.createElement('h2');
    subsTitle.textContent = 'Subcomponents';
    subsSection.appendChild(subsTitle);

    const subsList = document.createElement('div');
    subsList.className = 'catalogue-subcomponents-list';

    for (const sub of subcomponents) {
      const subCard = document.createElement('div');
      subCard.className = 'catalogue-subcomponent-card';

      const subLink = createNavLink(`/component/${sub.id}`, sub.title);
      subLink.addEventListener('click', (e) => {
        e.preventDefault();
        onNavigate(`/component/${sub.id}`);
      });
      subCard.appendChild(subLink);

      if (sub.description) {
        const subDesc = document.createElement('p');
        subDesc.textContent = sub.description;
        subCard.appendChild(subDesc);
      }

      subsList.appendChild(subCard);
    }

    subsSection.appendChild(subsList);
    root.appendChild(subsSection);
  }

  // Variants grid
  const variantsSection = document.createElement('section');
  variantsSection.className = 'catalogue-variants-section';

  const variantsTitle = document.createElement('h2');
  variantsTitle.textContent = 'Variants';
  variantsSection.appendChild(variantsTitle);

  const variantsGrid = document.createElement('div');
  variantsGrid.className = 'catalogue-variants-grid';

  // Sort scenarios - primary first
  const sortedScenarios = [...component.scenarios].sort((a, b) => {
    if (a.id === component.playground.primaryScenarioId) return -1;
    if (b.id === component.playground.primaryScenarioId) return 1;
    return 0;
  });

  for (const scenario of sortedScenarios) {
    const card = createScenarioCard(scenario, component, onNavigate);
    variantsGrid.appendChild(card);
  }

  variantsSection.appendChild(variantsGrid);
  root.appendChild(variantsSection);

  // Documentation section
  let docsSection: HTMLDivElement | null = null;

  if (component.docs) {
    docsSection = document.createElement('div');
    docsSection.className = 'catalogue-docs-section';

    const docsTitle = document.createElement('h2');
    docsTitle.textContent = 'Documentation';
    docsSection.appendChild(docsTitle);

    const docsContent = document.createElement('div');
    docsContent.className = 'catalogue-docs-content';
    docsContent.innerHTML = marked.parse(component.docs) as string;
    docsSection.appendChild(docsContent);

    root.appendChild(docsSection);
  }

  return {
    root,
    header,
    variantsGrid,
    docsSection,
  };
}

/**
 * Create a scenario card element.
 */
function createScenarioCard(
  scenario: RegistryScenario,
  component: RegistryComponent,
  onNavigate: (path: string) => void
): HTMLDivElement {
  const card = document.createElement('div');
  card.className = 'catalogue-scenario-card';

  const isPrimary = scenario.id === component.playground.primaryScenarioId;
  if (isPrimary) {
    card.classList.add('catalogue-scenario-card-primary');
  }

  // Preview container
  const preview = document.createElement('div');
  preview.className = 'catalogue-scenario-preview';
  preview.setAttribute('data-catalogue-container', '');

  // Render the scenario
  try {
    render(scenario.render, { container: preview, clear: true });
  } catch (err) {
    const error = document.createElement('div');
    error.className = 'catalogue-scenario-error';
    error.textContent = `Render error: ${err instanceof Error ? err.message : 'Unknown error'}`;
    preview.appendChild(error);
  }

  card.appendChild(preview);

  // Info section
  const info = document.createElement('div');
  info.className = 'catalogue-scenario-info';

  const titleRow = document.createElement('div');
  titleRow.className = 'catalogue-scenario-title-row';

  const title = document.createElement('h3');
  title.className = 'catalogue-scenario-title';
  title.textContent = scenario.title;
  titleRow.appendChild(title);

  if (isPrimary) {
    const primaryBadge = document.createElement('span');
    primaryBadge.className = 'catalogue-primary-badge';
    primaryBadge.textContent = 'Primary';
    titleRow.appendChild(primaryBadge);
  }

  info.appendChild(titleRow);

  if (scenario.description) {
    const desc = document.createElement('p');
    desc.className = 'catalogue-scenario-description';
    desc.textContent = scenario.description;
    info.appendChild(desc);
  }

  // Links
  const links = document.createElement('div');
  links.className = 'catalogue-scenario-links';

  const harnessLink = document.createElement('a');
  harnessLink.href = `#/harness/${scenario.id}`;
  harnessLink.className = 'catalogue-link';
  harnessLink.textContent = 'Harness';
  harnessLink.addEventListener('click', (e) => {
    e.preventDefault();
    onNavigate(`/harness/${scenario.id}`);
  });
  links.appendChild(harnessLink);

  info.appendChild(links);
  card.appendChild(info);

  return card;
}

/**
 * Render the component page into a container.
 */
export function renderComponentPage(
  container: HTMLElement,
  options: ComponentPageOptions
): ComponentPageElements | null {
  container.innerHTML = '';

  const page = createComponentPage(options);
  if (!page) {
    const notFound = document.createElement('div');
    notFound.className = 'catalogue-not-found';
    notFound.textContent = `Component "${options.componentId}" not found`;
    container.appendChild(notFound);
    return null;
  }

  container.appendChild(page.root);
  return page;
}
