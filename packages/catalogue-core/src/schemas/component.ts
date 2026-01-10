import { z } from 'zod';
import { ControlSpecSchema } from './control-spec.js';

/**
 * Component schema defines the structure of a component.json file
 * in the registry. Each component has metadata, exports, and playground config.
 */

export const ComponentStatusSchema = z.enum(['stable', 'beta', 'deprecated']);
export type ComponentStatus = z.infer<typeof ComponentStatusSchema>;

export const ComponentKindSchema = z.enum(['standalone', 'subcomponent', 'feature']);
export type ComponentKind = z.infer<typeof ComponentKindSchema>;

export const ComponentExportsSchema = z.object({
  /** Custom element tag name (must be kebab-case with at least one hyphen) */
  customElement: z.string().regex(/^[a-z][a-z0-9]*-[a-z0-9-]+$/, {
    message: 'Custom element name must be kebab-case with at least one hyphen (e.g., "my-button")'
  }),
  /** npm package name (optional, defaults to consumer's package) */
  package: z.string().optional(),
  /** Entry point path (optional, defaults to main entry) */
  entry: z.string().optional(),
});

export const PlaygroundConfigSchema = z.object({
  /** ID of the primary scenario to use as default in playground */
  primaryScenarioId: z.string().min(1),
  /** Control definitions keyed by property name */
  controls: z.record(ControlSpecSchema),
});

export const ComponentSchema = z.object({
  /** Unique identifier for the component (kebab-case) */
  id: z.string().min(1).regex(/^[a-z][a-z0-9-]*$/, {
    message: 'Component ID must be kebab-case starting with a letter'
  }),

  /** Human-readable title */
  title: z.string().min(1),

  /** Component maturity status */
  status: ComponentStatusSchema,

  /** Component kind */
  kind: ComponentKindSchema,

  /** Optional description */
  description: z.string().optional(),

  /** Tags for search and filtering */
  tags: z.array(z.string()).optional(),

  /** Category ID (must match a category defined in config) */
  category: z.string().regex(/^[a-z][a-z0-9-]*$/, {
    message: 'Category must be kebab-case starting with a letter'
  }).optional(),

  /** Export configuration */
  exports: ComponentExportsSchema,

  /** Playground configuration */
  playground: PlaygroundConfigSchema,

  /** Parent component ID (required when kind is 'subcomponent') */
  parentId: z.string().optional(),

  /** List of subcomponent IDs */
  subcomponents: z.array(z.string()).optional(),
}).refine(
  (data) => {
    // If kind is 'subcomponent', parentId must be provided
    if (data.kind === 'subcomponent' && !data.parentId) {
      return false;
    }
    return true;
  },
  {
    message: 'Subcomponents must have a parentId',
    path: ['parentId'],
  }
);

export type Component = z.infer<typeof ComponentSchema>;
export type ComponentExports = z.infer<typeof ComponentExportsSchema>;
export type PlaygroundConfig = z.infer<typeof PlaygroundConfigSchema>;

export interface ComponentValidationResult {
  success: boolean;
  data?: Component;
  errors?: Array<{
    path: string;
    message: string;
  }>;
}

export function validateComponent(data: unknown): ComponentValidationResult {
  const result = ComponentSchema.safeParse(data);
  if (!result.success) {
    return {
      success: false,
      errors: result.error.errors.map(e => ({
        path: e.path.join('.') || '(root)',
        message: e.message,
      })),
    };
  }
  return { success: true, data: result.data };
}

export function formatComponentErrors(errors: Array<{ path: string; message: string }>, filePath?: string): string {
  const prefix = filePath ? `${filePath}: ` : '';
  return errors.map(e => `${prefix}${e.path}: ${e.message}`).join('\n');
}
