import type { RenderNode } from '../schemas/index.js';

/**
 * RenderNode → DOM renderer.
 * Converts declarative RenderNode trees into actual DOM elements.
 */

export interface RenderOptions {
  /** Container element to render into */
  container: Element;
  /** Whether to clear the container before rendering */
  clear?: boolean;
  /** Callback when an error occurs */
  onError?: (error: Error, node: RenderNode) => void;
}

export interface RenderResult {
  /** The root element that was created */
  element: Element;
  /** Any errors that occurred during rendering */
  errors: Array<{ node: RenderNode; error: Error }>;
}

/**
 * Render a single RenderNode to a DOM element.
 */
export function renderNode(node: RenderNode): Element {
  const el = document.createElement(node.element);

  // Apply attributes (via setAttribute)
  if (node.attrs) {
    for (const [key, value] of Object.entries(node.attrs)) {
      if (value === null || value === undefined) {
        continue;
      }
      if (typeof value === 'boolean') {
        if (value) {
          el.setAttribute(key, '');
        }
        // false = don't set the attribute (HTML convention)
      } else {
        el.setAttribute(key, String(value));
      }
    }
  }

  // Apply properties (direct assignment for objects/arrays)
  if (node.props) {
    for (const [key, value] of Object.entries(node.props)) {
      (el as unknown as Record<string, unknown>)[key] = value;
    }
  }

  // Handle text content
  if (node.text !== undefined) {
    el.textContent = node.text;
  }

  // Handle slots
  if (node.slots) {
    for (const [slotName, content] of Object.entries(node.slots)) {
      renderSlotContent(el, slotName, content);
    }
  }

  // Handle children
  if (node.children) {
    for (const child of node.children) {
      const childEl = renderNode(child);
      el.appendChild(childEl);
    }
  }

  return el;
}

/**
 * Render slot content into an element.
 */
function renderSlotContent(
  parent: Element,
  slotName: string,
  content: string | RenderNode | RenderNode[]
): void {
  if (typeof content === 'string') {
    // Text slot content
    const span = document.createElement('span');
    if (slotName !== 'default') {
      span.setAttribute('slot', slotName);
    }
    span.textContent = content;
    parent.appendChild(span);
  } else if (Array.isArray(content)) {
    // Multiple elements in slot
    for (const node of content) {
      const el = renderNode(node);
      if (slotName !== 'default') {
        el.setAttribute('slot', slotName);
      }
      parent.appendChild(el);
    }
  } else {
    // Single RenderNode
    const el = renderNode(content);
    if (slotName !== 'default') {
      el.setAttribute('slot', slotName);
    }
    parent.appendChild(el);
  }
}

/**
 * Render a RenderNode tree into a container.
 */
export function render(node: RenderNode, options: RenderOptions): RenderResult {
  const errors: Array<{ node: RenderNode; error: Error }> = [];

  if (options.clear) {
    options.container.innerHTML = '';
  }

  try {
    const element = renderNode(node);
    options.container.appendChild(element);
    return { element, errors };
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    errors.push({ node, error: err });
    options.onError?.(err, node);

    // Create error marker element
    const errorEl = document.createElement('div');
    errorEl.setAttribute('data-catalogue-error', '');
    errorEl.textContent = `Render error: ${err.message}`;
    errorEl.style.cssText = 'color: red; padding: 1em; border: 1px solid red; font-family: monospace;';
    options.container.appendChild(errorEl);

    return { element: errorEl, errors };
  }
}

/**
 * Update an existing element with new properties.
 * Used for live playground updates.
 */
export function updateElement(
  element: Element,
  attrs?: Record<string, string | number | boolean | null>,
  props?: Record<string, unknown>
): void {
  // Update attributes
  if (attrs) {
    // Remove attributes that are no longer present
    const attrNames = element.getAttributeNames();
    for (const name of attrNames) {
      if (!(name in attrs)) {
        element.removeAttribute(name);
      }
    }

    // Set new/updated attributes
    for (const [key, value] of Object.entries(attrs)) {
      if (value === null || value === undefined) {
        element.removeAttribute(key);
      } else if (typeof value === 'boolean') {
        if (value) {
          element.setAttribute(key, '');
        } else {
          element.removeAttribute(key);
        }
      } else {
        element.setAttribute(key, String(value));
      }
    }
  }

  // Update properties
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      (element as unknown as Record<string, unknown>)[key] = value;
    }
  }
}

/**
 * Apply a RenderNode's configuration to an existing element.
 * Useful for playground where we update rather than recreate.
 */
export function applyNodeToElement(element: Element, node: RenderNode): void {
  updateElement(element, node.attrs, node.props);

  // Update text content if specified
  if (node.text !== undefined) {
    element.textContent = node.text;
  }
}
