import { z } from 'zod'

const DataloggerPayloadSchema = z.object({
  dataLoggerName: z.string(),
  createdBy: z.number().optional(),
  lastUpdatedBy: z.string().optional(),
  siteId: z.number(),
  dataLoggerId: z.number().optional(),
  status: z.number(),
  siteName: z.string().optional(),
})

const DataloggerPayload = z.object({
  dataLoggerName: z.string(),
  lastUpdatedBy: z.string(),
  siteId: z.number(),
  dataLoggerId: z.number().optional(),
  status: z.string(),
  siteName: z.string().optional(),
})
export const DataloggerSaveSchema = DataloggerPayloadSchema
export const DataloggerUpdateSchema = DataloggerPayload.partial()

export type DataloggerDTOType = z.infer<typeof DataloggerSaveSchema>
export type DataloggerUpdateDTOType = z.infer<typeof DataloggerPayload>
