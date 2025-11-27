import { z } from 'zod'

// ✅ Backend-aligned schema for a single currency record
const CurrencyBackendSchema = z.object({
  id: z.union([z.string(), z.number()])
    .transform((v) => (v === undefined ? undefined : String(v)))
    .optional(),
  siteId: z.number(),
  createdBy: z.number().optional(),
  status: z.number().optional(),
  gridCost: z.number().or(z.string()).transform((val) => Number(val)),
  dgCost: z.number().or(z.string()).transform((val) => Number(val)),
  pvCost: z.number().or(z.string()).transform((val) => Number(val)),
  gridEmissionFactor: z.number().or(z.string()).transform((val) => Number(val)).optional(),
  effectiveFromDate: z
    .union([z.string(), z.date()])
    .transform((val) => {
      if (val instanceof Date) return val.toISOString().split('T')[0]
      return val
    })
    .refine((val) => /^\d{4}-\d{2}-\d{2}$/.test(val), {
      message: 'Invalid date format. Expected yyyy-mm-dd',
    }),
  effectiveToDate: z
    .union([z.string(), z.date()])
    .transform((val) => {
      if (val instanceof Date) return val.toISOString().split('T')[0]
      return val
    })
    .refine((val) => /^\d{4}-\d{2}-\d{2}$/.test(val), {
      message: 'Invalid date format. Expected yyyy-mm-dd',
    }),
  currencyUnits: z.string().min(1),
})

// ✅ Schema for adding currency (backend expects an array of objects)
export const CurrencySaveSchema = z.array(CurrencyBackendSchema)

// ✅ Schema for updating a currency record (id required)
export const CurrencyUpdateSchema = CurrencyBackendSchema.extend({
  id: z.union([z.string(), z.number()]).transform((v) => String(v)),
})

// ✅ TypeScript types
export type CurrencyDTOType = z.infer<typeof CurrencySaveSchema>
export type CurrencyUpdateDTOType = z.infer<typeof CurrencyUpdateSchema>
