/**
 * Catalogue configuration for the consumer project.
 */

export default {
  title: 'Example Component Catalogue',
  categories: {
    items: [
      { id: 'forms', label: 'Forms & Inputs', description: 'Form controls and input components' },
      { id: 'layout', label: 'Layout', description: 'Container and layout components' },
      { id: 'feedback', label: 'Feedback', description: 'Alerts, notifications, and progress' },
    ],
    uncategorisedLabel: 'Other',
  },
  registryDir: './registry',
  outDir: '../../docs/demo',
  basePath: '/component-catalogue/demo/',
  port: 5173,
  components: {
    entry: './src/components/index.ts',
  },
  playwright: {
    breakpoints: [
      { name: 'mobile', width: 375, height: 667 },
      { name: 'tablet', width: 768, height: 1024 },
      { name: 'desktop', width: 1280, height: 800 },
    ],
    themes: ['light', 'dark'],
    screenshotDir: './screenshots',
  },
};
