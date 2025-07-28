import { z } from 'zod';

const ParameterSchema = z.object({
  parameter: z.string(),
  logic: z.enum(["Less", "Equal", "Greater"]),
  value: z.number(),
});

const BaseCustomizeAlertSchema = z.object({
  id: z.string().optional(),
  siteId: z.number(),
  equipmentId: z.number(),
  parameters: z.array(ParameterSchema),
  conditions: z.string(),
  errorMessage: z.string(),
  status: z.number(),
  userId: z.number().optional(),
  priority: z.enum(["Low", "Medium", "High"]),
  smsEnabled: z.boolean(),
  creationDate: z.string().datetime({ message: "Invalid ISO datetime format" }),
  fromTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/, {
    message: "Invalid time format (HH:mm:ss)",
  }),
  toTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/, {
    message: "Invalid time format (HH:mm:ss)",
  }),
  createdBy: z.number().optional(),
  lastUpdatedBy: z.number().optional(),

  // Optional fields that may be used in other contexts
  displayName: z.string().optional(),
  siteName: z.string().optional(),
  parameter: z.string().optional(),
});





export const CustomizeAlertSaveSchema = BaseCustomizeAlertSchema;
export const CustomizeAlertUpdateSchema = BaseCustomizeAlertSchema.partial();
export type CustomizeAlertDTOType = z.infer<typeof CustomizeAlertSaveSchema>;
export type CustomizeAlertUpdateDTOType = z.infer<typeof CustomizeAlertUpdateSchema>;