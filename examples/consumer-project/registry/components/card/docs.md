# Card

The Card component provides a container for grouping related content with visual separation through elevation.

## Usage

```html
<example-card>
  <h3 slot="header">Card Title</h3>
  <p>Card content goes here.</p>
  <span slot="footer">Footer content</span>
</example-card>
```

## Slots

The card has three slots:

- **header** - For the card title or header content
- **default** - For the main card content
- **footer** - For actions or metadata

## Elevation

Control the shadow depth with the `elevation` attribute:

```html
<example-card elevation="low">Subtle shadow</example-card>
<example-card elevation="medium">Default shadow</example-card>
<example-card elevation="high">Prominent shadow</example-card>
```

## Interactive Cards

Add the `interactive` attribute to make the card respond to hover:

```html
<example-card interactive>
  Click me!
</example-card>
```
