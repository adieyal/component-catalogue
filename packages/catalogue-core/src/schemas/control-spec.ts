import { z } from 'zod';

/**
 * ControlSpec defines the type and configuration of playground controls
 * that allow users to interactively modify component properties.
 */

const TextControlSchema = z.object({
  type: z.literal('text'),
  label: z.string().optional(),
  defaultValue: z.string().optional(),
  placeholder: z.string().optional(),
});

const NumberControlSchema = z.object({
  type: z.literal('number'),
  label: z.string().optional(),
  defaultValue: z.number().optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
});

const BooleanControlSchema = z.object({
  type: z.literal('boolean'),
  label: z.string().optional(),
  defaultValue: z.boolean().optional(),
});

const SelectControlSchema = z.object({
  type: z.literal('select'),
  label: z.string().optional(),
  defaultValue: z.string().optional(),
  options: z.array(z.union([
    z.string(),
    z.object({
      label: z.string(),
      value: z.string(),
    })
  ])),
});

const RadioControlSchema = z.object({
  type: z.literal('radio'),
  label: z.string().optional(),
  defaultValue: z.string().optional(),
  options: z.array(z.union([
    z.string(),
    z.object({
      label: z.string(),
      value: z.string(),
    })
  ])),
});

const ColorControlSchema = z.object({
  type: z.literal('color'),
  label: z.string().optional(),
  defaultValue: z.string().optional(),
});

const RangeControlSchema = z.object({
  type: z.literal('range'),
  label: z.string().optional(),
  defaultValue: z.number().optional(),
  min: z.number(),
  max: z.number(),
  step: z.number().optional(),
});

const JsonControlSchema = z.object({
  type: z.literal('json'),
  label: z.string().optional(),
  defaultValue: z.unknown().optional(),
});

export const ControlSpecSchema = z.discriminatedUnion('type', [
  TextControlSchema,
  NumberControlSchema,
  BooleanControlSchema,
  SelectControlSchema,
  RadioControlSchema,
  ColorControlSchema,
  RangeControlSchema,
  JsonControlSchema,
]);

export type ControlSpec = z.infer<typeof ControlSpecSchema>;

export type TextControl = z.infer<typeof TextControlSchema>;
export type NumberControl = z.infer<typeof NumberControlSchema>;
export type BooleanControl = z.infer<typeof BooleanControlSchema>;
export type SelectControl = z.infer<typeof SelectControlSchema>;
export type RadioControl = z.infer<typeof RadioControlSchema>;
export type ColorControl = z.infer<typeof ColorControlSchema>;
export type RangeControl = z.infer<typeof RangeControlSchema>;
export type JsonControl = z.infer<typeof JsonControlSchema>;

export function validateControlSpec(data: unknown): { success: true; data: ControlSpec } | { success: false; errors: string[] } {
  const result = ControlSpecSchema.safeParse(data);
  if (!result.success) {
    return {
      success: false,
      errors: result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`)
    };
  }
  return { success: true, data: result.data };
}
