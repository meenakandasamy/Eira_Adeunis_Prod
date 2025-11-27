import { string, z } from 'zod'

const DefmasterPayloadSchema = z.object({
  defMasterName: z.string(),
  createdBy: z.string().optional(),
  lastUpdatedBy:z.string().optional(),
 equipmentMakeId: z.number(),
 equipmentMakeName: z.string().optional(),
  status: z.number(),
  defMasterId:z.number().optional()
})


const DataloggerParameterMappingSchema = z.object({
  createdBy:z.number().optional(),
    defMasterId: z.number(),
  coEfficient: z.number(),
  parameterName: z.string().nullable(),
  stdParamsId: z.number(),
  uom: z.string(),
  sequence: z.number(),
  status: z.number(),
  filePath: z.string().optional(),


  defMapingId:z.number().optional(),
  lastUpdatedBy: z.number().optional(),
})
const UpdateParameterMappingSchema = z.object({

    defMasterId: z.number(),
  coEfficient: z.number(),
  parameterName: z.string().nullable(),
  stdParamsId: z.number(),
  uom: z.string(),
  sequence: z.number(),
  status: z.number(),
  filePath: z.string().optional(),


  defMapingId:z.number(),
  lastUpdatedBy: z.number(),
})

// Schema for the full payload array
const ParameterMappingSchema = z.array(DataloggerParameterMappingSchema)

export const ParameterMappingSaveSchema=ParameterMappingSchema

export const ParameterMappingUpdateSchema = z.array(UpdateParameterMappingSchema.partial());
export const DefmasterSaveSchema = DefmasterPayloadSchema
export const DefmasterUpdateSchema = DefmasterPayloadSchema.partial()

export type DefmasterDTOType = z.infer<typeof DefmasterSaveSchema>
export type DefmasterUpdateDTOType = z.infer<typeof DefmasterPayloadSchema>
export type MappingParameterSaveDTOType = z.infer<typeof ParameterMappingSaveSchema>
export type MappingParameterUpdateDTOType = z.infer<typeof ParameterMappingUpdateSchema>

