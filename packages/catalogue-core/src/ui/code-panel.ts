/**
 * Code panel component for displaying and copying HTML snippets.
 */

export interface CodePanelOptions {
  /** Code content to display */
  code: string;
  /** Language for syntax highlighting hints */
  language?: 'html' | 'javascript' | 'json';
  /** Whether the panel is collapsible */
  collapsible?: boolean;
  /** Initial collapsed state */
  collapsed?: boolean;
  /** Title for the panel */
  title?: string;
}

export interface CodePanelElements {
  wrapper: HTMLDivElement;
  header: HTMLDivElement;
  content: HTMLPreElement;
  copyButton: HTMLButtonElement;
}

/**
 * Create a code panel with copy functionality.
 */
export function createCodePanel(options: CodePanelOptions): CodePanelElements {
  const {
    code,
    language = 'html',
    collapsible = true,
    collapsed = false,
    title = 'Code',
  } = options;

  const wrapper = document.createElement('div');
  wrapper.className = 'catalogue-code-panel';
  wrapper.setAttribute('data-language', language);
  if (collapsed) {
    wrapper.setAttribute('data-collapsed', '');
  }

  // Header with title and copy button
  const header = document.createElement('div');
  header.className = 'catalogue-code-panel-header';

  const titleEl = document.createElement('span');
  titleEl.className = 'catalogue-code-panel-title';
  titleEl.textContent = title;

  if (collapsible) {
    titleEl.style.cursor = 'pointer';
    titleEl.addEventListener('click', () => {
      if (wrapper.hasAttribute('data-collapsed')) {
        wrapper.removeAttribute('data-collapsed');
      } else {
        wrapper.setAttribute('data-collapsed', '');
      }
    });
  }

  const copyButton = document.createElement('button');
  copyButton.className = 'catalogue-code-panel-copy';
  copyButton.type = 'button';
  copyButton.textContent = 'Copy';
  copyButton.title = 'Copy to clipboard';

  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code);
      copyButton.textContent = 'Copied!';
      copyButton.classList.add('copied');
      setTimeout(() => {
        copyButton.textContent = 'Copy';
        copyButton.classList.remove('copied');
      }, 2000);
    } catch (err) {
      copyButton.textContent = 'Failed';
      setTimeout(() => {
        copyButton.textContent = 'Copy';
      }, 2000);
    }
  });

  header.appendChild(titleEl);
  header.appendChild(copyButton);

  // Code content
  const content = document.createElement('pre');
  content.className = 'catalogue-code-panel-content';

  const codeEl = document.createElement('code');
  codeEl.className = `language-${language}`;
  codeEl.textContent = code;
  content.appendChild(codeEl);

  wrapper.appendChild(header);
  wrapper.appendChild(content);

  return {
    wrapper,
    header,
    content,
    copyButton,
  };
}

/**
 * Update the code content in a code panel.
 */
export function updateCodePanel(panel: CodePanelElements, code: string): void {
  const codeEl = panel.content.querySelector('code');
  if (codeEl) {
    codeEl.textContent = code;
  }

  // Update the copy button handler
  const newCopyButton = panel.copyButton.cloneNode(true) as HTMLButtonElement;
  newCopyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code);
      newCopyButton.textContent = 'Copied!';
      newCopyButton.classList.add('copied');
      setTimeout(() => {
        newCopyButton.textContent = 'Copy';
        newCopyButton.classList.remove('copied');
      }, 2000);
    } catch (err) {
      newCopyButton.textContent = 'Failed';
      setTimeout(() => {
        newCopyButton.textContent = 'Copy';
      }, 2000);
    }
  });

  panel.copyButton.replaceWith(newCopyButton);
  panel.copyButton = newCopyButton;
}

/**
 * Format HTML code for display.
 */
export function formatHtml(html: string, indent: number = 2): string {
  // Simple HTML formatting - just ensure consistent indentation
  const lines = html.split('\n');
  let level = 0;
  const indentStr = ' '.repeat(indent);

  return lines
    .map(line => {
      const trimmed = line.trim();
      if (!trimmed) return '';

      // Decrease level for closing tags
      if (trimmed.startsWith('</')) {
        level = Math.max(0, level - 1);
      }

      const result = indentStr.repeat(level) + trimmed;

      // Increase level for opening tags (not self-closing)
      if (
        trimmed.startsWith('<') &&
        !trimmed.startsWith('</') &&
        !trimmed.endsWith('/>') &&
        !trimmed.includes('</') // inline closing
      ) {
        level++;
      }

      return result;
    })
    .filter(line => line.length > 0)
    .join('\n');
}
