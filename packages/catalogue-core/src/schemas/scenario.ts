import { z } from 'zod';
import { RenderNodeSchema, type RenderNode } from './render-node.js';

/**
 * Scenario schema defines the structure of a scenario.json file.
 * Scenarios define specific component configurations for documentation,
 * testing, and the catalogue UI.
 *
 * This schema is also used for example.json files, which have identical structure.
 */

export const ScenarioSchema = z.object({
  /** Unique identifier for the scenario (kebab-case) */
  id: z.string().min(1).regex(/^[a-z][a-z0-9-]*$/, {
    message: 'Scenario ID must be kebab-case starting with a letter'
  }),

  /** Human-readable title */
  title: z.string().min(1),

  /** Optional description explaining the scenario */
  description: z.string().optional(),

  /** Component ID this scenario belongs to */
  componentId: z.string().min(1),

  /** Tags for search and filtering */
  tags: z.array(z.string()).optional(),

  /** The RenderNode tree that defines the DOM structure */
  render: RenderNodeSchema,

  /** Optional viewport configuration for screenshots */
  viewport: z.object({
    width: z.number().positive().optional(),
    height: z.number().positive().optional(),
  }).optional(),

  /** Optional background color override */
  background: z.string().optional(),

  /** Whether this is the primary scenario (shown first) */
  primary: z.boolean().optional(),
});

export type Scenario = z.infer<typeof ScenarioSchema>;

// Alias for examples - identical schema
export const ExampleSchema = ScenarioSchema;
export type Example = Scenario;

export interface ScenarioValidationResult {
  success: boolean;
  data?: Scenario;
  errors?: Array<{
    path: string;
    message: string;
  }>;
}

export function validateScenario(data: unknown): ScenarioValidationResult {
  const result = ScenarioSchema.safeParse(data);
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

export function validateExample(data: unknown): ScenarioValidationResult {
  return validateScenario(data);
}

export function formatScenarioErrors(errors: Array<{ path: string; message: string }>, filePath?: string): string {
  const prefix = filePath ? `${filePath}: ` : '';
  return errors.map(e => `${prefix}${e.path}: ${e.message}`).join('\n');
}
