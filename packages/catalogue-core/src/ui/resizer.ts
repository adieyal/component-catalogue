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
}

export interface Breakpoint {
  name: string;
  width: number;
  height: number;
}

export const DEFAULT_BREAKPOINTS: Breakpoint[] = [
  { name: 'Mobile S', width: 320, height: 568 },
  { name: 'Mobile M', width: 375, height: 667 },
  { name: 'Mobile L', width: 425, height: 812 },
  { name: 'Tablet', width: 768, height: 1024 },
  { name: 'Laptop', width: 1024, height: 768 },
  { name: 'Desktop', width: 1440, height: 900 },
];

export interface ResizerElements {
  wrapper: HTMLDivElement;
  container: HTMLDivElement;
  content: HTMLDivElement;
  handleRight: HTMLDivElement;
  handleBottom: HTMLDivElement;
  handleCorner: HTMLDivElement;
  dimensionLabel: HTMLDivElement;
}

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
  } = options;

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
    const rect = container.getBoundingClientRect();
    dimensionLabel.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`;
  };

  // Resize logic
  let isResizing = false;
  let startX = 0;
  let startY = 0;
  let startWidth = 0;
  let startHeight = 0;
  let resizeMode: 'right' | 'bottom' | 'corner' = 'corner';

  const onMouseDown = (e: MouseEvent, mode: 'right' | 'bottom' | 'corner') => {
    isResizing = true;
    resizeMode = mode;
    startX = e.clientX;
    startY = e.clientY;
    const rect = container.getBoundingClientRect();
    startWidth = rect.width;
    startHeight = rect.height;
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

  // Initial dimension update
  requestAnimationFrame(updateDimensionLabel);

  return {
    wrapper,
    container,
    content,
    handleRight,
    handleBottom,
    handleCorner,
    dimensionLabel,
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

  for (const bp of breakpoints) {
    const button = document.createElement('button');
    button.className = 'catalogue-breakpoint-button';
    button.textContent = bp.name;
    button.title = `${bp.width} × ${bp.height}`;
    button.type = 'button';

    button.addEventListener('click', () => {
      resizer.container.style.width = `${bp.width}px`;
      resizer.container.style.height = `${bp.height}px`;
      resizer.dimensionLabel.textContent = `${bp.width} × ${bp.height}`;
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
  width: number,
  height: number
): void {
  resizer.container.style.width = `${width}px`;
  resizer.container.style.height = `${height}px`;
  resizer.dimensionLabel.textContent = `${width} × ${height}`;
}
