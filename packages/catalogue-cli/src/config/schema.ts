/**
 * Configuration schema for catalogue.config.ts
 */

import { z } from 'zod';

export const CategoryDefinitionSchema = z.object({
  /** Unique category identifier (kebab-case) */
  id: z.string().min(1).regex(/^[a-z][a-z0-9-]*$/, {
    message: 'Category ID must be kebab-case starting with a letter'
  }),
  /** Human-readable label */
  label: z.string().min(1),
  /** Optional description */
  description: z.string().optional(),
});

export type CategoryDefinition = z.infer<typeof CategoryDefinitionSchema>;

export const CategoriesConfigSchema = z.object({
  /** Category definitions */
  items: z.array(CategoryDefinitionSchema).default([]),
  /** Label for uncategorised components */
  uncategorisedLabel: z.string().optional().default('Other'),
});

export const CatalogueConfigSchema = z.object({
  /** Title for the catalogue */
  title: z.string().optional().default('Component Catalogue'),

  /** Category configuration */
  categories: CategoriesConfigSchema.optional().default({ items: [], uncategorisedLabel: 'Other' }),

  /** Path to the registry directory (relative to config) */
  registryDir: z.string().optional().default('./registry'),

  /** Output directory for builds (relative to config) */
  outDir: z.string().optional().default('./dist/catalogue'),

  /** Base path for deployment (e.g., '/docs/ui/') */
  basePath: z.string().optional().default('/'),

  /** Port for dev server */
  port: z.number().optional().default(5173),

  /** Component imports configuration */
  components: z.object({
    /** Path to component entry point (relative to config) */
    entry: z.string().optional().default('./src/components/index.ts'),
    /** Package name for imports */
    package: z.string().optional(),
  }).optional().default({}),

  /** Playwright test configuration */
  playwright: z.object({
    /** Breakpoints for visual regression tests */
    breakpoints: z.array(z.object({
      name: z.string(),
      width: z.number(),
      height: z.number(),
    })).optional(),
    /** Themes to test */
    themes: z.array(z.enum(['light', 'dark'])).optional().default(['light', 'dark']),
    /** Screenshot directory */
    screenshotDir: z.string().optional().default('./screenshots'),
  }).optional().default({}),

  /** Additional Vite configuration */
  vite: z.record(z.unknown()).optional(),
});

export type CatalogueConfig = z.infer<typeof CatalogueConfigSchema>;

export interface ResolvedConfig extends CatalogueConfig {
  /** Absolute path to config file */
  configPath: string;
  /** Absolute path to config directory */
  configDir: string;
  /** Absolute path to registry */
  registryPath: string;
  /** Absolute path to output directory */
  outPath: string;
}

export function validateConfig(data: unknown): { success: true; data: CatalogueConfig } | { success: false; errors: string[] } {
  const result = CatalogueConfigSchema.safeParse(data);
  if (!result.success) {
    return {
      success: false,
      errors: result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`),
    };
  }
  return { success: true, data: result.data };
}
