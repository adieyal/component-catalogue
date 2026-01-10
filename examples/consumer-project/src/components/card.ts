/**
 * Example Card Web Component
 */

export class ExampleCard extends HTMLElement {
  static get observedAttributes() {
    return ['elevation', 'interactive'];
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

  get elevation(): string {
    return this.getAttribute('elevation') || 'medium';
  }

  get interactive(): boolean {
    return this.hasAttribute('interactive');
  }

  private render() {
    const elevation = this.elevation;
    const interactive = this.interactive;

    this.shadowRoot!.innerHTML = `
      <style>
        :host {
          display: block;
        }

        .card {
          background: white;
          border-radius: 12px;
          overflow: hidden;
          transition: all 0.2s ease;
        }

        :host-context([data-theme="dark"]) .card {
          background: #2a2a2a;
        }

        /* Elevation */
        .card.low {
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
        }

        .card.medium {
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }

        .card.high {
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        }

        /* Interactive */
        .card.interactive {
          cursor: pointer;
        }

        .card.interactive:hover {
          transform: translateY(-2px);
        }

        .card.interactive.low:hover {
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
        }

        .card.interactive.medium:hover {
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
        }

        .card.interactive.high:hover {
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }

        /* Slots */
        .card-header {
          padding: 16px 20px;
          border-bottom: 1px solid #e5e5e5;
        }

        :host-context([data-theme="dark"]) .card-header {
          border-bottom-color: #404040;
        }

        .card-body {
          padding: 20px;
        }

        .card-footer {
          padding: 16px 20px;
          border-top: 1px solid #e5e5e5;
        }

        :host-context([data-theme="dark"]) .card-footer {
          border-top-color: #404040;
        }

        ::slotted([slot="header"]) {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
        }
      </style>
      <div class="card ${elevation} ${interactive ? 'interactive' : ''}">
        <div class="card-header">
          <slot name="header"></slot>
        </div>
        <div class="card-body">
          <slot></slot>
        </div>
        <div class="card-footer">
          <slot name="footer"></slot>
        </div>
      </div>
    `;
  }
}

customElements.define('example-card', ExampleCard);
