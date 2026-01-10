/**
 * Landing page - Component list with search and filters.
 */

import type { Registry, RegistryComponent, GroupedComponents, CategoryDefinition } from '../../registry/index.js';
import { searchComponents, getComponentsByCategory } from '../../registry/index.js';
import { createNavLink } from '../router.js';

export interface LandingPageOptions {
  registry: Registry;
  onNavigate: (path: string) => void;
}

export interface LandingPageElements {
  root: HTMLDivElement;
  searchInput: HTMLInputElement;
  filterContainer: HTMLDivElement;
  componentList: HTMLDivElement;
}

/**
 * Create the landing page.
 */
export function createLandingPage(options: LandingPageOptions): LandingPageElements {
  const { registry, onNavigate } = options;

  const root = document.createElement('div');
  root.className = 'catalogue-landing';
  root.setAttribute('data-catalogue-root', '');

  // Header
  const header = document.createElement('header');
  header.className = 'catalogue-landing-header';

  const title = document.createElement('h1');
  title.className = 'catalogue-landing-title';
  title.textContent = 'Component Catalogue';
  header.appendChild(title);

  root.appendChild(header);

  // Search and filters
  const controls = document.createElement('div');
  controls.className = 'catalogue-landing-controls';

  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'catalogue-search-input';
  searchInput.placeholder = 'Search components...';
  searchInput.setAttribute('aria-label', 'Search components');
  controls.appendChild(searchInput);

  const filterContainer = document.createElement('div');
  filterContainer.className = 'catalogue-filters';

  // Status filter
  const statusFilter = createFilterGroup('Status', [
    { value: 'stable', label: 'Stable' },
    { value: 'beta', label: 'Beta' },
    { value: 'deprecated', label: 'Deprecated' },
  ]);
  filterContainer.appendChild(statusFilter.container);

  // Kind filter
  const kindFilter = createFilterGroup('Kind', [
    { value: 'standalone', label: 'Standalone' },
    { value: 'feature', label: 'Feature' },
  ]);
  filterContainer.appendChild(kindFilter.container);

  controls.appendChild(filterContainer);

  // Expand/Collapse toggle (only shown when categories exist)
  const hasCategories = registry.categories.items.length > 0;
  let expandCollapseToggle: HTMLButtonElement | null = null;

  if (hasCategories) {
    expandCollapseToggle = document.createElement('button');
    expandCollapseToggle.className = 'catalogue-expand-toggle';
    expandCollapseToggle.textContent = 'Collapse All';
    expandCollapseToggle.setAttribute('data-expanded', 'true');
    controls.appendChild(expandCollapseToggle);
  }

  root.appendChild(controls);

  // Component list
  const componentList = document.createElement('div');
  componentList.className = 'catalogue-component-list';
  root.appendChild(componentList);

  // Get all status and kind checkboxes
  const statusCheckboxes = statusFilter.container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
  const kindCheckboxes = kindFilter.container.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');

  // Render function
  const renderComponents = () => {
    const query = searchInput.value;

    const selectedStatuses = Array.from(statusCheckboxes)
      .filter(cb => cb.checked)
      .map(cb => cb.value);

    const selectedKinds = Array.from(kindCheckboxes)
      .filter(cb => cb.checked)
      .map(cb => cb.value);

    const filters = {
      status: selectedStatuses.length > 0 ? selectedStatuses : undefined,
      kind: selectedKinds.length > 0 ? selectedKinds : undefined,
    };

    const isFiltering = !!(query || filters.status || filters.kind);

    componentList.innerHTML = '';

    if (hasCategories && !isFiltering) {
      // Grouped view by category
      componentList.classList.remove('catalogue-component-list--flat');
      const grouped = getComponentsByCategory(registry);

      if (grouped.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'catalogue-empty-state';
        empty.textContent = 'No components found';
        componentList.appendChild(empty);
        return;
      }

      for (const group of grouped) {
        const section = createCategorySection(group, registry.categories.uncategorisedLabel, onNavigate);
        componentList.appendChild(section);
      }
    } else {
      // Flat view (filtering or no categories defined)
      componentList.classList.add('catalogue-component-list--flat');
      const components = isFiltering
        ? searchComponents(registry, query, filters)
        : getComponentsByCategory(registry).flatMap(g => g.components);

      if (components.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'catalogue-empty-state';
        empty.textContent = 'No components found';
        componentList.appendChild(empty);
        return;
      }

      for (const component of components) {
        const card = createComponentCard(component, onNavigate);
        componentList.appendChild(card);
      }
    }
  };

  // Event listeners
  searchInput.addEventListener('input', () => {
    renderComponents();
  });

  statusCheckboxes.forEach(cb => {
    cb.addEventListener('change', renderComponents);
  });

  kindCheckboxes.forEach(cb => {
    cb.addEventListener('change', renderComponents);
  });

  // Expand/Collapse toggle handler
  if (expandCollapseToggle) {
    expandCollapseToggle.addEventListener('click', () => {
      const isExpanded = expandCollapseToggle!.getAttribute('data-expanded') === 'true';
      const details = componentList.querySelectorAll<HTMLDetailsElement>('.catalogue-category-section');

      details.forEach(d => {
        d.open = !isExpanded;
      });

      expandCollapseToggle!.setAttribute('data-expanded', String(!isExpanded));
      expandCollapseToggle!.textContent = isExpanded ? 'Expand All' : 'Collapse All';
    });
  }

  // Initial render
  renderComponents();

  return {
    root,
    searchInput,
    filterContainer,
    componentList,
  };
}

/**
 * Create a category section with collapsible content.
 */
function createCategorySection(
  group: GroupedComponents,
  uncategorisedLabel: string,
  onNavigate: (path: string) => void
): HTMLDetailsElement {
  const details = document.createElement('details');
  details.className = 'catalogue-category-section';
  details.open = true;

  const summary = document.createElement('summary');
  summary.className = 'catalogue-category-header';

  const label = group.category?.label ?? uncategorisedLabel;

  const labelSpan = document.createElement('span');
  labelSpan.className = 'catalogue-category-label';
  labelSpan.textContent = label;

  const countSpan = document.createElement('span');
  countSpan.className = 'catalogue-category-count';
  countSpan.textContent = `(${group.components.length})`;

  summary.appendChild(labelSpan);
  summary.appendChild(countSpan);

  if (group.category?.description) {
    summary.title = group.category.description;
  }

  details.appendChild(summary);

  const content = document.createElement('div');
  content.className = 'catalogue-category-content';

  for (const component of group.components) {
    const card = createComponentCard(component, onNavigate);
    content.appendChild(card);
  }

  details.appendChild(content);
  return details;
}

/**
 * Create a filter group with checkboxes.
 */
function createFilterGroup(
  label: string,
  options: Array<{ value: string; label: string }>
): { container: HTMLDivElement } {
  const container = document.createElement('div');
  container.className = 'catalogue-filter-group';

  const labelEl = document.createElement('span');
  labelEl.className = 'catalogue-filter-label';
  labelEl.textContent = label;
  container.appendChild(labelEl);

  for (const option of options) {
    const checkbox = document.createElement('label');
    checkbox.className = 'catalogue-filter-option';

    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = option.value;

    const text = document.createElement('span');
    text.textContent = option.label;

    checkbox.appendChild(input);
    checkbox.appendChild(text);
    container.appendChild(checkbox);
  }

  return { container };
}

/**
 * Create a component card element.
 */
function createComponentCard(
  component: RegistryComponent,
  onNavigate: (path: string) => void
): HTMLDivElement {
  const card = document.createElement('div');
  card.className = 'catalogue-component-card';
  card.setAttribute('data-status', component.status);
  card.setAttribute('data-kind', component.kind);

  // Header with title and status
  const header = document.createElement('div');
  header.className = 'catalogue-component-card-header';

  const title = document.createElement('h3');
  title.className = 'catalogue-component-card-title';

  const link = createNavLink(`/component/${component.id}`, component.title);
  link.addEventListener('click', (e) => {
    e.preventDefault();
    onNavigate(`/component/${component.id}`);
  });
  title.appendChild(link);

  const badge = document.createElement('span');
  badge.className = 'catalogue-status-badge';
  badge.setAttribute('data-status', component.status);
  badge.textContent = component.status;

  header.appendChild(title);
  header.appendChild(badge);
  card.appendChild(header);

  // Description
  if (component.description) {
    const desc = document.createElement('p');
    desc.className = 'catalogue-component-card-description';
    desc.textContent = component.description;
    card.appendChild(desc);
  }

  // Tags
  if (component.tags && component.tags.length > 0) {
    const tagsContainer = document.createElement('div');
    tagsContainer.className = 'catalogue-component-card-tags';

    for (const tag of component.tags) {
      const tagEl = document.createElement('span');
      tagEl.className = 'catalogue-tag';
      tagEl.textContent = tag;
      tagsContainer.appendChild(tagEl);
    }

    card.appendChild(tagsContainer);
  }

  // Scenario count
  const meta = document.createElement('div');
  meta.className = 'catalogue-component-card-meta';
  meta.textContent = `${component.scenarios.length} scenario${component.scenarios.length !== 1 ? 's' : ''}`;
  card.appendChild(meta);

  return card;
}

/**
 * Render the landing page into a container.
 */
export function renderLandingPage(
  container: HTMLElement,
  options: LandingPageOptions
): LandingPageElements {
  container.innerHTML = '';
  const page = createLandingPage(options);
  container.appendChild(page.root);
  return page;
}
