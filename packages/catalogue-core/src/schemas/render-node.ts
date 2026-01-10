import { z } from 'zod';

/**
 * RenderNode represents a declarative DOM structure that can be
 * rendered to actual DOM elements or serialized to HTML.
 */

// Base render node without recursive children (for Zod lazy reference)
const BaseRenderNodeSchema = z.object({
  /** Element tag name (e.g., 'div', 'my-component') */
  element: z.string().min(1),

  /** DOM attributes (set via setAttribute) */
  attrs: z.record(z.union([z.string(), z.number(), z.boolean(), z.null()])).optional(),

  /** DOM properties (set directly on element, for objects/arrays) */
  props: z.record(z.unknown()).optional(),

  /** Text content (mutually exclusive with children) */
  text: z.string().optional(),
});

// Recursive RenderNode schema
export const RenderNodeSchema: z.ZodType<RenderNode> = BaseRenderNodeSchema.extend({
  /** Named slots - content to render with slot attribute */
  slots: z.record(z.union([
    z.string(),
    z.lazy(() => RenderNodeSchema),
    z.array(z.lazy(() => RenderNodeSchema))
  ])).optional(),

  /** Child elements */
  children: z.array(z.lazy(() => RenderNodeSchema)).optional(),
});

export interface RenderNode {
  element: string;
  attrs?: Record<string, string | number | boolean | null>;
  props?: Record<string, unknown>;
  slots?: Record<string, string | RenderNode | RenderNode[]>;
  children?: RenderNode[];
  text?: string;
}

export type { RenderNode as RenderNodeType };

export function validateRenderNode(data: unknown): { success: true; data: RenderNode } | { success: false; errors: string[] } {
  const result = RenderNodeSchema.safeParse(data);
  if (!result.success) {
    return {
      success: false,
      errors: result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`)
    };
  }
  return { success: true, data: result.data };
}
