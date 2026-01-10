# Button

The Button component is a fundamental UI element for user interactions.

## Usage

```html
<example-button>Click me</example-button>
```

## Variants

The button supports four visual variants:

- **Primary** - For main actions
- **Secondary** - For secondary actions
- **Outline** - For tertiary actions
- **Danger** - For destructive actions

```html
<example-button variant="primary">Primary</example-button>
<example-button variant="secondary">Secondary</example-button>
<example-button variant="outline">Outline</example-button>
<example-button variant="danger">Danger</example-button>
```

## Sizes

Three sizes are available:

```html
<example-button size="small">Small</example-button>
<example-button size="medium">Medium</example-button>
<example-button size="large">Large</example-button>
```

## Disabled State

Add the `disabled` attribute to disable the button:

```html
<example-button disabled>Disabled</example-button>
```

## Accessibility

The button component uses a native `<button>` element internally, ensuring proper keyboard navigation and screen reader support.
