/**
 * Resizable container component for playground and harness views.
 * Supports drag-to-resize with dimension display and breakpoint presets.
 */

export interface ResizerOptions {
  /** Initial width (CSS value) */
  initialWidth?: string;
  /** Initial height (CSS value) */
  initialHeight?: string;
  /** Minimum width in pixels */
  minWidth?: number;
  /** Minimum height in pixels */
  minHeight?: number;
  /** Maximum width in pixels */
  maxWidth?: number;
  /** Maximum height in pixels */
  maxHeight?: number;
  /** Callback when dimensions change */
  onResize?: (width: number, height: number) => void;
  /** Callback when full screen mode changes */
  onFullScreenChange?: (isFullScreen: boolean) => void;
  /** Enable smooth transitions for preset changes */
  animatePresets?: boolean;
}

export interface Breakpoint {
  name: string;
  width: number;
  height: number;
  /** If true, this breakpoint fills available space */
  fullScreen?: boolean;
}

export const DEFAULT_BREAKPOINTS: Breakpoint[] = [
  { name: 'Mobile S', width: 320, height: 568 },
  { name: 'Mobile M', width: 375, height: 667 },
  { name: 'Mobile L', width: 425, height: 812 },
  { name: 'Tablet', width: 768, height: 1024 },
  { name: 'Laptop', width: 1024, height: 768 },
  { name: 'Desktop', width: 1440, height: 900 },
  { name: 'Full', width: 0, height: 0, fullScreen: true },
];

export interface ResizerElements {
  wrapper: HTMLDivElement;
  container: HTMLDivElement;
  content: HTMLDivElement;
  handleRight: HTMLDivElement;
  handleBottom: HTMLDivElement;
  handleCorner: HTMLDivElement;
  dimensionLabel: HTMLDivElement;
  /** Set dimensions with optional animation */
  setSize: (width: number | 'full', height: number | 'full', animate?: boolean) => void;
  /** Check if currently in full screen mode */
  isFullScreen: () => boolean;
}

/** CSS for smooth transitions */
const TRANSITION_STYLE = 'width 0.3s ease, height 0.3s ease';

/**
 * Create a resizable container.
 */
export function createResizer(options: ResizerOptions = {}): ResizerElements {
  const {
    initialWidth = '100%',
    initialHeight = 'auto',
    minWidth = 200,
    minHeight = 100,
    maxWidth = 2000,
    maxHeight = 2000,
    onResize,
    onFullScreenChange,
    animatePresets = true,
  } = options;

  let isFullScreenMode = false;

  // Wrapper for the whole resizer
  const wrapper = document.createElement('div');
  wrapper.className = 'catalogue-resizer-wrapper';

  // Container that gets resized
  const container = document.createElement('div');
  container.className = 'catalogue-resizer';
  container.setAttribute('data-catalogue-container', '');
  container.style.width = initialWidth;
  container.style.height = initialHeight;
  container.style.minWidth = `${minWidth}px`;
  container.style.minHeight = `${minHeight}px`;

  // Content area inside the container
  const content = document.createElement('div');
  content.className = 'catalogue-resizer-content';
  content.style.cssText = 'container-type: inline-size; width: 100%; height: 100%;';
  container.appendChild(content);

  // Resize handles
  const handleRight = document.createElement('div');
  handleRight.className = 'catalogue-resizer-handle catalogue-resizer-handle-right';

  const handleBottom = document.createElement('div');
  handleBottom.className = 'catalogue-resizer-handle catalogue-resizer-handle-bottom';

  const handleCorner = document.createElement('div');
  handleCorner.className = 'catalogue-resizer-handle catalogue-resizer-handle-corner';

  container.appendChild(handleRight);
  container.appendChild(handleBottom);
  container.appendChild(handleCorner);

  // Dimension label
  const dimensionLabel = document.createElement('div');
  dimensionLabel.className = 'catalogue-resizer-dimensions';
  container.appendChild(dimensionLabel);

  const updateDimensionLabel = () => {
    if (isFullScreenMode) {
      dimensionLabel.textContent = 'Full Screen';
    } else {
      const rect = container.getBoundingClientRect();
      dimensionLabel.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`;
    }
  };

  // Enable/disable transition
  const setTransition = (enabled: boolean) => {
    container.style.transition = enabled ? TRANSITION_STYLE : 'none';
  };

  // Resize logic
  let isResizing = false;
  let startX = 0;
  let startY = 0;
  let startWidth = 0;
  let startHeight = 0;
  let resizeMode: 'right' | 'bottom' | 'corner' = 'corner';

  const onMouseDown = (e: MouseEvent, mode: 'right' | 'bottom' | 'corner') => {
    // Exit full screen mode when manually resizing
    if (isFullScreenMode) {
      isFullScreenMode = false;
      container.classList.remove('catalogue-resizer-fullscreen');
      onFullScreenChange?.(false);
    }

    isResizing = true;
    resizeMode = mode;
    startX = e.clientX;
    startY = e.clientY;
    const rect = container.getBoundingClientRect();
    startWidth = rect.width;
    startHeight = rect.height;

    // Disable transition during drag
    setTransition(false);

    document.body.style.cursor = mode === 'corner' ? 'nwse-resize' : mode === 'right' ? 'ew-resize' : 'ns-resize';
    document.body.style.userSelect = 'none';
    e.preventDefault();
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!isResizing) return;

    const deltaX = e.clientX - startX;
    const deltaY = e.clientY - startY;

    let newWidth = startWidth;
    let newHeight = startHeight;

    if (resizeMode === 'right' || resizeMode === 'corner') {
      newWidth = Math.max(minWidth, Math.min(maxWidth, startWidth + deltaX));
    }

    if (resizeMode === 'bottom' || resizeMode === 'corner') {
      newHeight = Math.max(minHeight, Math.min(maxHeight, startHeight + deltaY));
    }

    container.style.width = `${newWidth}px`;
    container.style.height = `${newHeight}px`;

    updateDimensionLabel();
    onResize?.(newWidth, newHeight);
  };

  const onMouseUp = () => {
    if (isResizing) {
      isResizing = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }
  };

  handleRight.addEventListener('mousedown', (e) => onMouseDown(e, 'right'));
  handleBottom.addEventListener('mousedown', (e) => onMouseDown(e, 'bottom'));
  handleCorner.addEventListener('mousedown', (e) => onMouseDown(e, 'corner'));

  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('mouseup', onMouseUp);

  wrapper.appendChild(container);

  // Update dimension label after transition ends
  container.addEventListener('transitionend', updateDimensionLabel);

  // Initial dimension update
  requestAnimationFrame(updateDimensionLabel);

  // Set size method with animation support
  const setSize = (width: number | 'full', height: number | 'full', animate = animatePresets) => {
    const wasFullScreen = isFullScreenMode;

    if (width === 'full' || height === 'full') {
      // Full screen mode
      isFullScreenMode = true;
      container.classList.add('catalogue-resizer-fullscreen');
      setTransition(animate);
      container.style.width = '100%';
      container.style.height = '100%';
      updateDimensionLabel();

      // Notify if state changed
      if (!wasFullScreen) {
        onFullScreenChange?.(true);
      }

      // Get actual dimensions after layout
      requestAnimationFrame(() => {
        const rect = container.getBoundingClientRect();
        onResize?.(rect.width, rect.height);
      });
    } else {
      // Fixed size mode
      isFullScreenMode = false;
      container.classList.remove('catalogue-resizer-fullscreen');
      setTransition(animate);
      container.style.width = `${width}px`;
      container.style.height = `${height}px`;
      updateDimensionLabel();
      onResize?.(width, height);

      // Notify if state changed
      if (wasFullScreen) {
        onFullScreenChange?.(false);
      }
    }
  };

  const isFullScreen = () => isFullScreenMode;

  return {
    wrapper,
    container,
    content,
    handleRight,
    handleBottom,
    handleCorner,
    dimensionLabel,
    setSize,
    isFullScreen,
  };
}

/**
 * Create breakpoint preset buttons.
 */
export function createBreakpointPresets(
  resizer: ResizerElements,
  breakpoints: Breakpoint[] = DEFAULT_BREAKPOINTS,
  onSelect?: (breakpoint: Breakpoint) => void
): HTMLDivElement {
  const presets = document.createElement('div');
  presets.className = 'catalogue-breakpoint-presets';

  let activeButton: HTMLButtonElement | null = null;

  for (const bp of breakpoints) {
    const button = document.createElement('button');
    button.className = 'catalogue-breakpoint-button';
    button.textContent = bp.name;
    button.title = bp.fullScreen ? 'Fill available space' : `${bp.width} × ${bp.height}`;
    button.type = 'button';

    button.addEventListener('click', () => {
      // Update active state
      activeButton?.classList.remove('active');
      button.classList.add('active');
      activeButton = button;

      if (bp.fullScreen) {
        resizer.setSize('full', 'full', true);
      } else {
        resizer.setSize(bp.width, bp.height, true);
        resizer.dimensionLabel.textContent = `${bp.width} × ${bp.height}`;
      }
      onSelect?.(bp);
    });

    presets.appendChild(button);
  }

  return presets;
}

/**
 * Set specific dimensions on a resizer.
 */
export function setResizerDimensions(
  resizer: ResizerElements,
  width: number | 'full',
  height: number | 'full',
  animate = true
): void {
  resizer.setSize(width, height, animate);
}

/**
 * Get CSS styles for the resizer component.
 */
export function getResizerStyles(): string {
  return `
    .catalogue-resizer-wrapper {
      display: flex;
      justify-content: center;
      padding: 1rem;
      min-height: 200px;
      background: var(--catalogue-bg-secondary, #f5f5f5);
    }

    .catalogue-resizer {
      position: relative;
      background: var(--catalogue-bg, #fff);
      border: 1px solid var(--catalogue-border, #e0e0e0);
      border-radius: 4px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .catalogue-resizer-fullscreen {
      border-radius: 0;
    }

    .catalogue-resizer-content {
      width: 100%;
      height: 100%;
      overflow: auto;
    }

    .catalogue-resizer-handle {
      position: absolute;
      background: transparent;
      z-index: 10;
    }

    .catalogue-resizer-handle-right {
      top: 0;
      right: -4px;
      width: 8px;
      height: 100%;
      cursor: ew-resize;
    }

    .catalogue-resizer-handle-bottom {
      bottom: -4px;
      left: 0;
      width: 100%;
      height: 8px;
      cursor: ns-resize;
    }

    .catalogue-resizer-handle-corner {
      bottom: -4px;
      right: -4px;
      width: 16px;
      height: 16px;
      cursor: nwse-resize;
    }

    .catalogue-resizer-handle-corner::after {
      content: '';
      position: absolute;
      bottom: 4px;
      right: 4px;
      width: 8px;
      height: 8px;
      border-right: 2px solid var(--catalogue-border, #ccc);
      border-bottom: 2px solid var(--catalogue-border, #ccc);
    }

    .catalogue-resizer-dimensions {
      position: absolute;
      bottom: 8px;
      right: 8px;
      padding: 2px 6px;
      font-size: 11px;
      font-family: monospace;
      background: rgba(0, 0, 0, 0.6);
      color: #fff;
      border-radius: 3px;
      pointer-events: none;
      opacity: 0.8;
    }

    .catalogue-breakpoint-presets {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      padding: 0.5rem;
      background: var(--catalogue-bg, #fff);
      border-bottom: 1px solid var(--catalogue-border, #e0e0e0);
    }

    .catalogue-breakpoint-button {
      padding: 0.25rem 0.75rem;
      font-size: 0.8rem;
      border: 1px solid var(--catalogue-border, #ddd);
      border-radius: 4px;
      background: var(--catalogue-bg, #fff);
      color: var(--catalogue-text, #333);
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .catalogue-breakpoint-button:hover {
      background: var(--catalogue-bg-hover, #f0f0f0);
      border-color: var(--catalogue-border-hover, #bbb);
    }

    .catalogue-breakpoint-button.active {
      background: var(--catalogue-primary, #3b82f6);
      border-color: var(--catalogue-primary, #3b82f6);
      color: #fff;
    }

    /* Full screen mode - hides sidebar and header */
    .catalogue-playground-fullscreen {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 1000;
      background: var(--catalogue-bg, #fff);
    }

    .catalogue-playground-fullscreen .catalogue-playground-header,
    .catalogue-playground-fullscreen .catalogue-playground-sidebar {
      display: none;
    }

    .catalogue-playground-fullscreen .catalogue-playground-main {
      height: 100%;
    }

    .catalogue-playground-fullscreen .catalogue-playground-preview-section {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    .catalogue-playground-fullscreen .catalogue-resizer-wrapper {
      flex: 1;
      padding: 0;
    }

    .catalogue-playground-fullscreen .catalogue-resizer {
      width: 100% !important;
      height: 100% !important;
      border-radius: 0;
      border: none;
      box-shadow: none;
    }

    .catalogue-playground-fullscreen .catalogue-breakpoint-presets {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      z-index: 10;
      background: rgba(255, 255, 255, 0.95);
      border-bottom: 1px solid var(--catalogue-border, #e0e0e0);
    }

    [data-theme="dark"] .catalogue-playground-fullscreen .catalogue-breakpoint-presets {
      background: rgba(30, 30, 30, 0.95);
    }
  `;
}
