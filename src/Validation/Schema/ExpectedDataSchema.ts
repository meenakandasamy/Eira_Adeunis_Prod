import { z } from 'zod'

/* -------------------------------------------------------------------------- */
/*                                Base Payload                                */
/* -------------------------------------------------------------------------- */

const ExpectedDataPayloadSchema = z.object({
  siteId: z.union([z.number(), z.string()]),
  month: z.string().min(1, 'Month is required'),
  currentYear: z.union([z.number(), z.string()]),

  globHor: z.union([z.number(), z.string()]).optional().default(''),
  diffHor: z.union([z.number(), z.string()]).optional().default(''),
  tAmb: z.union([z.number(), z.string()]).optional().default(''),
  globInc: z.union([z.number(), z.string()]).optional().default(''),
  globEff: z.union([z.number(), z.string()]).optional().default(''),
  eGrid: z.union([z.number(), z.string()]).optional().default(''),
  pr: z.union([z.number(), z.string()]).optional().default(''),

  /* ---- optional meta (used mainly in update) ---- */
  id: z.union([z.string(), z.number()]).optional(),
  createdBy: z.union([z.number(), z.string()]).optional(),
  status: z.union([z.number(), z.string()]).optional(),
})

/* -------------------------------------------------------------------------- */
/*                              Save / Update                                 */
/* -------------------------------------------------------------------------- */

export const ExpectedDataSaveSchema = ExpectedDataPayloadSchema

export const ExpectedDataUpdateSchema =
  ExpectedDataPayloadSchema.partial()

/* -------------------------------------------------------------------------- */
/*                                   DTOs                                     */
/* -------------------------------------------------------------------------- */

export type ExpectedDataSaveDTOType = z.infer<
  typeof ExpectedDataSaveSchema
>

export type ExpectedDataUpdateDTOType = z.infer<
  typeof ExpectedDataUpdateSchema
>
