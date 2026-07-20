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

export const fieldTypeSchema = z.enum(fieldTypeValues);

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

const textFieldSchema = baseFieldSchema
  .extend({
    type: z.literal("text"),
  })
  .strict();

const textareaFieldSchema = baseFieldSchema
  .extend({
    type: z.literal("textarea"),
  })
  .strict();

const numberFieldSchema = baseFieldSchema
  .extend({
    type: z.literal("number"),
  })
  .strict();

const dateFieldSchema = baseFieldSchema
  .extend({
    type: z.literal("date"),
  })
  .strict();

const emailFieldSchema = baseFieldSchema
  .extend({
    type: z.literal("email"),
  })
  .strict();

const phoneFieldSchema = baseFieldSchema
  .extend({
    type: z.literal("phone"),
  })
  .strict();

const checkboxFieldSchema = baseFieldSchema
  .extend({
    type: z.literal("checkbox"),
  })
  .strict();

const dropdownFieldSchema = baseFieldSchema
  .extend({
    type: z.literal("dropdown"),
    options: fieldOptionListSchema,
  })
  .strict();

const radioFieldSchema = baseFieldSchema
  .extend({
    type: z.literal("radio"),
    options: fieldOptionListSchema,
  })
  .strict();

const multiselectFieldSchema = baseFieldSchema
  .extend({
    type: z.literal("multiselect"),
    options: fieldOptionListSchema,
  })
  .strict();

const fileFieldSchema = baseFieldSchema
  .extend({
    type: z.literal("file"),
    ...fileFieldConstraintsSchema.shape,
  })
  .strict();

export const fieldSchema = z.discriminatedUnion("type", [
  textFieldSchema,
  textareaFieldSchema,
  numberFieldSchema,
  dateFieldSchema,
  dropdownFieldSchema,
  radioFieldSchema,
  checkboxFieldSchema,
  multiselectFieldSchema,
  emailFieldSchema,
  phoneFieldSchema,
  fileFieldSchema,
]);

export const formDefinitionSchema = z
  .object({
    title: z.string().trim().min(1).max(120),
    fields: z.array(fieldSchema).min(1, "Forms need at least one field."),
  })
  .strict()
  .superRefine((form, context) => {
    const fieldIds = new Set<string>();

    form.fields.forEach((field, index) => {
      if (fieldIds.has(field.id)) {
        context.addIssue({
          code: "custom",
          message: "Field IDs must be unique within a form.",
          path: ["fields", index, "id"],
        });
      }

      fieldIds.add(field.id);
    });
  });

export type FieldType = z.infer<typeof fieldTypeSchema>;
export type FieldOption = z.infer<typeof fieldOptionSchema>;
export type FileFieldConstraints = z.infer<typeof fileFieldConstraintsSchema>;
export type FieldDefinition = z.infer<typeof fieldSchema>;
export type FormDefinition = z.infer<typeof formDefinitionSchema>;
