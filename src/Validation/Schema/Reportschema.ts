import { z } from 'zod'

const ReportPayloadSchema = z.object({
  ReportMasterName: z.string(),
createdBy:z.string().optional(),
  lastUpdatedBy: z.string().optional(),
  customerId: z.number(),
  Report: z.number(),
  customerName:z.string().optional(),
  ReportMasterId:z.number().optional(),
  createdDate:z.number().optional(),

})

export const ReportSaveSchema = ReportPayloadSchema
export const ReportUpdateSchema = ReportPayloadSchema.partial()
export type ReportDTOType = z.infer<typeof ReportSaveSchema>
export type ReportUpdateDTOType = z.infer<typeof ReportUpdateSchema>


