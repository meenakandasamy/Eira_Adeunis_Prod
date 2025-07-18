import { z } from 'zod';

export const ErrorCodepaySchema = z.object({
  approvedBy: z.string(),              // "5" as a string
  categoryId: z.number(),              // 1
  createdBy: z.string(),               // "1" as a string
  equipmentTypeId: z.number(),        // 214
  description: z.string(),            // "test"
  errorMessage: z.string(),           // "message"
  messageType: z.string(),            // "Test"
  errorCode: z.string(),              // "34567"
  priority: z.number(),               // 3
  status: z.number(),                 // 1
  customerIds: z.array(z.number()),   // [2]
  companyId: z.number()  ,
  customerName:z.string().optional()  ,  
   equipmentType:z.string().optional()  , 
    equipmentCategory:z.string().optional()  ,   // 2
});
export const ErrorSaveSchema = ErrorCodepaySchema;
export const ErrorUpdateSchema = ErrorCodepaySchema.partial();

export type ErrorCodeSaveDTO = z.infer<typeof ErrorSaveSchema>;
export type ErrorcodeupdateDTO = z.infer<typeof ErrorUpdateSchema>;
