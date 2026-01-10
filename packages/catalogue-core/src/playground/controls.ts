/**
 * Control panel generator for the playground.
 * Creates form controls based on component.json control specs.
 */

import type { RegistryComponent } from '../registry/index.js';
import type { ControlSpec } from '../schemas/index.js';

export interface ControlsOptions {
  component: RegistryComponent;
  values: Record<string, unknown>;
  onChange: (propName: string, value: unknown) => void;
}

export interface ControlsElements {
  container: HTMLDivElement;
  controls: Map<string, HTMLElement>;
}

/**
 * Create the controls panel for a component.
 */
export function createControls(options: ControlsOptions): ControlsElements {
  const { component, values, onChange } = options;

  const container = document.createElement('div');
  container.className = 'catalogue-controls';

  const controls = new Map<string, HTMLElement>();

  for (const [propName, spec] of Object.entries(component.playground.controls)) {
    const control = createControl(propName, spec, values[propName], (value) => {
      onChange(propName, value);
    });

    controls.set(propName, control.wrapper);
    container.appendChild(control.wrapper);
  }

  return { container, controls };
}

interface ControlElements {
  wrapper: HTMLDivElement;
  input: HTMLElement;
}

/**
 * Create a single control based on its spec.
 */
function createControl(
  propName: string,
  spec: ControlSpec,
  initialValue: unknown,
  onChange: (value: unknown) => void
): ControlElements {
  const wrapper = document.createElement('div');
  wrapper.className = 'catalogue-control';
  wrapper.setAttribute('data-control-type', spec.type);

  const label = document.createElement('label');
  label.className = 'catalogue-control-label';
  label.textContent = spec.label || propName;

  wrapper.appendChild(label);

  let input: HTMLElement;

  switch (spec.type) {
    case 'text':
      input = createTextControl(propName, spec, initialValue as string | undefined, onChange);
      break;
    case 'number':
      input = createNumberControl(propName, spec, initialValue as number | undefined, onChange);
      break;
    case 'boolean':
      input = createBooleanControl(propName, spec, initialValue as boolean | undefined, onChange);
      break;
    case 'select':
      input = createSelectControl(propName, spec, initialValue as string | undefined, onChange);
      break;
    case 'radio':
      input = createRadioControl(propName, spec, initialValue as string | undefined, onChange);
      break;
    case 'color':
      input = createColorControl(propName, spec, initialValue as string | undefined, onChange);
      break;
    case 'range':
      input = createRangeControl(propName, spec, initialValue as number | undefined, onChange);
      break;
    case 'json':
      input = createJsonControl(propName, spec, initialValue, onChange);
      break;
    default:
      input = document.createElement('span');
      input.textContent = `Unknown control type`;
  }

  wrapper.appendChild(input);

  return { wrapper, input };
}

function createTextControl(
  propName: string,
  spec: { defaultValue?: string; placeholder?: string },
  initialValue: string | undefined,
  onChange: (value: string) => void
): HTMLInputElement {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'catalogue-control-input';
  input.name = propName;
  input.value = initialValue ?? spec.defaultValue ?? '';
  if (spec.placeholder) {
    input.placeholder = spec.placeholder;
  }

  input.addEventListener('input', () => {
    onChange(input.value);
  });

  return input;
}

function createNumberControl(
  propName: string,
  spec: { defaultValue?: number; min?: number; max?: number; step?: number },
  initialValue: number | undefined,
  onChange: (value: number) => void
): HTMLInputElement {
  const input = document.createElement('input');
  input.type = 'number';
  input.className = 'catalogue-control-input';
  input.name = propName;
  input.value = String(initialValue ?? spec.defaultValue ?? 0);

  if (spec.min !== undefined) input.min = String(spec.min);
  if (spec.max !== undefined) input.max = String(spec.max);
  if (spec.step !== undefined) input.step = String(spec.step);

  input.addEventListener('input', () => {
    onChange(parseFloat(input.value) || 0);
  });

  return input;
}

function createBooleanControl(
  propName: string,
  spec: { defaultValue?: boolean },
  initialValue: boolean | undefined,
  onChange: (value: boolean) => void
): HTMLDivElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'catalogue-control-checkbox';

  const input = document.createElement('input');
  input.type = 'checkbox';
  input.className = 'catalogue-control-checkbox-input';
  input.name = propName;
  input.checked = initialValue ?? spec.defaultValue ?? false;

  input.addEventListener('change', () => {
    onChange(input.checked);
  });

  wrapper.appendChild(input);

  return wrapper;
}

function createSelectControl(
  propName: string,
  spec: {
    defaultValue?: string;
    options: Array<string | { label: string; value: string }>;
  },
  initialValue: string | undefined,
  onChange: (value: string) => void
): HTMLSelectElement {
  const select = document.createElement('select');
  select.className = 'catalogue-control-select';
  select.name = propName;

  for (const option of spec.options) {
    const opt = document.createElement('option');
    if (typeof option === 'string') {
      opt.value = option;
      opt.textContent = option;
    } else {
      opt.value = option.value;
      opt.textContent = option.label;
    }
    select.appendChild(opt);
  }

  select.value = initialValue ?? spec.defaultValue ?? '';

  select.addEventListener('change', () => {
    onChange(select.value);
  });

  return select;
}

function createRadioControl(
  propName: string,
  spec: {
    defaultValue?: string;
    options: Array<string | { label: string; value: string }>;
  },
  initialValue: string | undefined,
  onChange: (value: string) => void
): HTMLDivElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'catalogue-control-radio-group';

  const currentValue = initialValue ?? spec.defaultValue;

  for (const option of spec.options) {
    const label = document.createElement('label');
    label.className = 'catalogue-control-radio';

    const input = document.createElement('input');
    input.type = 'radio';
    input.name = propName;

    const value = typeof option === 'string' ? option : option.value;
    const text = typeof option === 'string' ? option : option.label;

    input.value = value;
    input.checked = value === currentValue;

    input.addEventListener('change', () => {
      if (input.checked) {
        onChange(input.value);
      }
    });

    const span = document.createElement('span');
    span.textContent = text;

    label.appendChild(input);
    label.appendChild(span);
    wrapper.appendChild(label);
  }

  return wrapper;
}

function createColorControl(
  propName: string,
  spec: { defaultValue?: string },
  initialValue: string | undefined,
  onChange: (value: string) => void
): HTMLInputElement {
  const input = document.createElement('input');
  input.type = 'color';
  input.className = 'catalogue-control-color';
  input.name = propName;
  input.value = initialValue ?? spec.defaultValue ?? '#000000';

  input.addEventListener('input', () => {
    onChange(input.value);
  });

  return input;
}

function createRangeControl(
  propName: string,
  spec: { defaultValue?: number; min: number; max: number; step?: number },
  initialValue: number | undefined,
  onChange: (value: number) => void
): HTMLDivElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'catalogue-control-range-wrapper';

  const input = document.createElement('input');
  input.type = 'range';
  input.className = 'catalogue-control-range';
  input.name = propName;
  input.min = String(spec.min);
  input.max = String(spec.max);
  if (spec.step !== undefined) input.step = String(spec.step);
  input.value = String(initialValue ?? spec.defaultValue ?? spec.min);

  const valueDisplay = document.createElement('span');
  valueDisplay.className = 'catalogue-control-range-value';
  valueDisplay.textContent = input.value;

  input.addEventListener('input', () => {
    valueDisplay.textContent = input.value;
    onChange(parseFloat(input.value));
  });

  wrapper.appendChild(input);
  wrapper.appendChild(valueDisplay);

  return wrapper;
}

function createJsonControl(
  propName: string,
  spec: { defaultValue?: unknown },
  initialValue: unknown,
  onChange: (value: unknown) => void
): HTMLTextAreaElement {
  const textarea = document.createElement('textarea');
  textarea.className = 'catalogue-control-json';
  textarea.name = propName;
  textarea.rows = 4;

  const value = initialValue ?? spec.defaultValue;
  textarea.value = value !== undefined ? JSON.stringify(value, null, 2) : '';

  textarea.addEventListener('input', () => {
    try {
      const parsed = JSON.parse(textarea.value);
      textarea.classList.remove('invalid');
      onChange(parsed);
    } catch {
      textarea.classList.add('invalid');
    }
  });

  return textarea;
}
