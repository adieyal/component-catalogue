/**
 * Example Button Web Component
 */

export class ExampleButton extends HTMLElement {
  static get observedAttributes() {
    return ['variant', 'size', 'disabled'];
  }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  get variant(): string {
    return this.getAttribute('variant') || 'primary';
  }

  get size(): string {
    return this.getAttribute('size') || 'medium';
  }

  get disabled(): boolean {
    return this.hasAttribute('disabled');
  }

  private render() {
    const variant = this.variant;
    const size = this.size;
    const disabled = this.disabled;

    this.shadowRoot!.innerHTML = `
      <style>
        :host {
          display: inline-block;
        }

        button {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.15s ease;
        }

        button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* Sizes */
        button.small {
          padding: 6px 12px;
          font-size: 12px;
        }

        button.medium {
          padding: 8px 16px;
          font-size: 14px;
        }

        button.large {
          padding: 12px 24px;
          font-size: 16px;
        }

        /* Variants */
        button.primary {
          background: #3b82f6;
          color: white;
        }

        button.primary:hover:not(:disabled) {
          background: #2563eb;
        }

        button.secondary {
          background: #6b7280;
          color: white;
        }

        button.secondary:hover:not(:disabled) {
          background: #4b5563;
        }

        button.outline {
          background: transparent;
          border: 2px solid #3b82f6;
          color: #3b82f6;
        }

        button.outline:hover:not(:disabled) {
          background: #eff6ff;
        }

        button.danger {
          background: #ef4444;
          color: white;
        }

        button.danger:hover:not(:disabled) {
          background: #dc2626;
        }
      </style>
      <button class="${variant} ${size}" ${disabled ? 'disabled' : ''}>
        <slot></slot>
      </button>
    `;
  }
}

customElements.define('example-button', ExampleButton);
