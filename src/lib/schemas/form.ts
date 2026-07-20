import { z } from "zod";

export const fieldTypeValues = [
  "text",
  "textarea",
  "number",
  "date",
  "dropdown",
  "radio",
  "checkbox",
  "multiselect",
  "email",
  "phone",
  "file",
] as const;

export const fieldIdSchema = z
  .string()
  .regex(
    /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/,
    "Field IDs must use lowercase kebab-case.",
  );

export const fieldOptionSchema = z
  .object({
    value: z.string().trim().min(1).max(80),
    label: z.string().trim().min(1).max(120),
  })
  .strict();

const fileMimeTypeSchema = z
  .string()
  .trim()
  .regex(
    /^[a-z0-9.+-]+\/(?:[a-z0-9.+-]+|\*)$/i,
    "File types must be valid MIME types.",
  );

const baseFieldSchema = z
  .object({
    id: fieldIdSchema,
    label: z.string().trim().min(1).max(120),
    required: z.boolean(),
  })
  .strict();

export const fieldOptionListSchema = z
  .array(fieldOptionSchema)
  .min(1, "Choice fields need at least one option.")
  .superRefine((options, context) => {
    const values = new Set<string>();

    options.forEach((option, index) => {
      if (values.has(option.value)) {
        context.addIssue({
          code: "custom",
          message: "Option values must be unique within a field.",
          path: [index, "value"],
        });
      }

      values.add(option.value);
    });
  });

export const fileFieldConstraintsSchema = z
  .object({
    accept: z.array(fileMimeTypeSchema).min(1).optional(),
    maxFiles: z.number().int().positive().optional(),
    maxSizeBytes: z.number().int().positive().optional(),
  })
  .strict();
