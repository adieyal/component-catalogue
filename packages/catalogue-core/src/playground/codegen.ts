/**
 * HTML code generation from RenderNode.
 * Generates deterministic, copy-pasteable HTML snippets.
 */

import type { RenderNode } from '../schemas/index.js';

export interface CodegenOptions {
  /** Indentation string (default: 2 spaces) */
  indent?: string;
  /** Include script tag for complex props */
  includeScript?: boolean;
  /** ID to use for element reference in script */
  elementId?: string;
}

/**
 * Generate HTML from a RenderNode.
 */
export function generateHtml(node: RenderNode, options: CodegenOptions = {}): string {
  const { indent = '  ', includeScript = true, elementId } = options;

  const lines: string[] = [];
  const propsToSet: Array<{ key: string; value: unknown }> = [];

  generateNodeHtml(node, lines, propsToSet, '', indent, elementId);

  // If we have complex props, add a script tag
  if (includeScript && propsToSet.length > 0) {
    lines.push('');
    lines.push('<script type="module">');

    const selector = elementId ? `#${elementId}` : node.element;
    lines.push(`${indent}const el = document.querySelector('${selector}');`);

    for (const { key, value } of propsToSet) {
      const valueStr = JSON.stringify(value);
      lines.push(`${indent}el.${key} = ${valueStr};`);
    }

    lines.push('</script>');
  }

  return lines.join('\n');
}

/**
 * Generate HTML for a single node recursively.
 */
function generateNodeHtml(
  node: RenderNode,
  lines: string[],
  propsToSet: Array<{ key: string; value: unknown }>,
  currentIndent: string,
  indentStep: string,
  elementId?: string
): void {
  // Build opening tag
  let openTag = `<${node.element}`;

  // Add ID if specified
  if (elementId) {
    openTag += ` id="${escapeAttr(elementId)}"`;
  }

  // Add attributes
  if (node.attrs) {
    for (const [key, value] of Object.entries(node.attrs)) {
      if (value === null || value === undefined) {
        continue;
      }
      if (typeof value === 'boolean') {
        if (value) {
          openTag += ` ${key}`;
        }
        // false = omit attribute
      } else {
        openTag += ` ${key}="${escapeAttr(String(value))}"`;
      }
    }
  }

  // Track props that need script assignment
  if (node.props) {
    for (const [key, value] of Object.entries(node.props)) {
      propsToSet.push({ key, value });
    }
  }

  // Determine if we need a closing tag
  const hasContent = node.text !== undefined || node.children?.length || node.slots && Object.keys(node.slots).length > 0;
  const selfClosingTags = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
    'link', 'meta', 'param', 'source', 'track', 'wbr'
  ]);

  if (!hasContent && selfClosingTags.has(node.element)) {
    lines.push(`${currentIndent}${openTag} />`);
    return;
  }

  openTag += '>';

  // Simple text content on same line
  if (node.text !== undefined && !node.children?.length && !node.slots) {
    lines.push(`${currentIndent}${openTag}${escapeHtml(node.text)}</${node.element}>`);
    return;
  }

  lines.push(`${currentIndent}${openTag}`);

  const childIndent = currentIndent + indentStep;

  // Render text content
  if (node.text !== undefined) {
    lines.push(`${childIndent}${escapeHtml(node.text)}`);
  }

  // Render slots
  if (node.slots) {
    for (const [slotName, content] of Object.entries(node.slots)) {
      renderSlotContent(content, slotName, lines, propsToSet, childIndent, indentStep);
    }
  }

  // Render children
  if (node.children) {
    for (const child of node.children) {
      generateNodeHtml(child, lines, propsToSet, childIndent, indentStep);
    }
  }

  lines.push(`${currentIndent}</${node.element}>`);
}

/**
 * Render slot content to HTML.
 */
function renderSlotContent(
  content: string | RenderNode | RenderNode[],
  slotName: string,
  lines: string[],
  propsToSet: Array<{ key: string; value: unknown }>,
  currentIndent: string,
  indentStep: string
): void {
  if (typeof content === 'string') {
    // Text slot content
    if (slotName === 'default') {
      lines.push(`${currentIndent}${escapeHtml(content)}`);
    } else {
      lines.push(`${currentIndent}<span slot="${escapeAttr(slotName)}">${escapeHtml(content)}</span>`);
    }
  } else if (Array.isArray(content)) {
    for (const node of content) {
      const nodeWithSlot = slotName === 'default' ? node : addSlotAttr(node, slotName);
      generateNodeHtml(nodeWithSlot, lines, propsToSet, currentIndent, indentStep);
    }
  } else {
    const nodeWithSlot = slotName === 'default' ? content : addSlotAttr(content, slotName);
    generateNodeHtml(nodeWithSlot, lines, propsToSet, currentIndent, indentStep);
  }
}

/**
 * Add slot attribute to a render node.
 */
function addSlotAttr(node: RenderNode, slotName: string): RenderNode {
  return {
    ...node,
    attrs: {
      ...node.attrs,
      slot: slotName,
    },
  };
}

/**
 * Escape HTML entities.
 */
function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Escape attribute value.
 */
function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Generate just the HTML without script tags.
 */
export function generateHtmlOnly(node: RenderNode, options: Omit<CodegenOptions, 'includeScript'> = {}): string {
  return generateHtml(node, { ...options, includeScript: false });
}

/**
 * Generate JavaScript code for setting complex properties.
 */
export function generatePropsScript(
  node: RenderNode,
  selector: string,
  options: { indent?: string } = {}
): string | null {
  const { indent = '  ' } = options;

  if (!node.props || Object.keys(node.props).length === 0) {
    return null;
  }

  const lines: string[] = [];
  lines.push(`const el = document.querySelector('${selector}');`);

  for (const [key, value] of Object.entries(node.props)) {
    const valueStr = JSON.stringify(value);
    lines.push(`el.${key} = ${valueStr};`);
  }

  return lines.map(line => `${indent}${line}`).join('\n');
}
