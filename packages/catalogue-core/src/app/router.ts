/**
 * Client-side router for the catalogue app.
 * Handles hash-based routing for simplicity and static hosting compatibility.
 */

export interface Route {
  pattern: RegExp;
  handler: (params: Record<string, string>, query: URLSearchParams) => void;
}

export interface RouterOptions {
  /** Base path for the application */
  basePath?: string;
  /** Root element to render into */
  root: HTMLElement;
  /** Called when no route matches */
  onNotFound?: (path: string) => void;
}

export class Router {
  private routes: Route[] = [];
  private options: RouterOptions;

  constructor(options: RouterOptions) {
    this.options = options;
    this.setupListeners();
  }

  /**
   * Add a route.
   */
  route(pattern: string, handler: Route['handler']): this {
    // Convert pattern to regex
    // :param becomes named capture group
    const regexPattern = pattern
      .replace(/\//g, '\\/')
      .replace(/:([a-zA-Z]+)/g, '(?<$1>[^/]+)');

    this.routes.push({
      pattern: new RegExp(`^${regexPattern}$`),
      handler,
    });

    return this;
  }

  /**
   * Navigate to a path.
   */
  navigate(path: string): void {
    window.location.hash = path;
  }

  /**
   * Get current path from hash.
   */
  getCurrentPath(): string {
    const hash = window.location.hash.slice(1); // Remove #
    return hash || '/';
  }

  /**
   * Get query parameters from current URL.
   */
  getQueryParams(): URLSearchParams {
    const hash = window.location.hash.slice(1);
    const queryIndex = hash.indexOf('?');
    if (queryIndex === -1) {
      return new URLSearchParams();
    }
    return new URLSearchParams(hash.slice(queryIndex + 1));
  }

  /**
   * Resolve the current route.
   */
  resolve(): void {
    const hash = window.location.hash.slice(1) || '/';
    const queryIndex = hash.indexOf('?');
    const path = queryIndex === -1 ? hash : hash.slice(0, queryIndex);
    const query = this.getQueryParams();

    for (const route of this.routes) {
      const match = path.match(route.pattern);
      if (match) {
        const params = match.groups || {};
        route.handler(params, query);
        return;
      }
    }

    // No route matched
    this.options.onNotFound?.(path);
  }

  /**
   * Start listening for route changes.
   */
  private setupListeners(): void {
    window.addEventListener('hashchange', () => this.resolve());
    // Also resolve on initial load
    window.addEventListener('DOMContentLoaded', () => this.resolve());
  }

  /**
   * Manually trigger route resolution.
   */
  start(): void {
    this.resolve();
  }
}

/**
 * Create a navigation link element.
 */
export function createNavLink(href: string, text: string, className?: string): HTMLAnchorElement {
  const link = document.createElement('a');
  link.href = `#${href}`;
  link.textContent = text;
  if (className) {
    link.className = className;
  }
  return link;
}

/**
 * Parse route parameters from a URL pattern match.
 */
export function parseRouteParams(pattern: string, path: string): Record<string, string> | null {
  const regexPattern = pattern
    .replace(/\//g, '\\/')
    .replace(/:([a-zA-Z]+)/g, '(?<$1>[^/]+)');

  const regex = new RegExp(`^${regexPattern}$`);
  const match = path.match(regex);

  if (!match) return null;
  return match.groups || {};
}
