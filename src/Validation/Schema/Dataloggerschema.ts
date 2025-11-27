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


const DataloggerParameterMappingSchema = z.object({
  parameterName: z.string().nullable(),
  stdParamsId: z.number(),
  uom: z.string(),
  sequence: z.number(),
  status: z.number(),
  siteName: z.string().optional(),
  filePath: z.string(),

  dataLoggerId: z.number(),
  createdBy: z.number(),
  siteId: z.number(),
  coEfficient: z.number(),
})
const UpdateParameterMappingSchema = z.object({
  parameterName: z.string().nullable(),
  stdParamsId: z.number(),
  uom: z.string(),
  sequence: z.number(),
  status: z.number(),
  siteName: z.string().optional(),
  filePath: z.string().optional(),
  mapingId:z.number().optional(),
  dataLoggerId: z.number(),
  lastUpdatedBy: z.number(),
  siteId: z.number(),
  coEfficient: z.number(),
})

// Schema for the full payload array
const ParameterMappingSchema = z.array(DataloggerParameterMappingSchema)
export const DataloggerMappingSave = z.object({
 DataloggerParameterMappingSchema,

})

export const ParameterMappingSaveSchema=ParameterMappingSchema
export const ParameterMappingUpdateSchema = z.array(UpdateParameterMappingSchema.partial());
// export const ParameterMappingUpdateSchema=ParameterMappingSchema.partial()
export const DataloggerSaveSchema = DataloggerPayloadSchema
export const DataloggerUpdateSchema = DataloggerPayload.partial()


export type DataloggerDTOType = z.infer<typeof DataloggerSaveSchema>
export type DataloggerUpdateDTOType = z.infer<typeof DataloggerPayload>
export type MappingParameterSaveDTOType = z.infer<typeof ParameterMappingSaveSchema>
export type MappingParameterUpdateDTOType = z.infer<typeof ParameterMappingUpdateSchema>
