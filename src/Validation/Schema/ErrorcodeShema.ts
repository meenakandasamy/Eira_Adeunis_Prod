import { z } from 'zod';

export const ErrorCodepaySchema = z.object({
  approvedBy: z.string(),             
  categoryId: z.number(),              
  createdBy: z.string().optional(),   
  lastUpdatedBy:z.string().optional() ,        
  equipmentTypeId: z.number(),       
  description: z.string(),          
  errorMessage: z.string(),  
  messageType: z.string(),
  errorCode: z.string(),    
  priority: z.number(), 
  status: z.number(),    
  errorId:z.number() .optional()   ,     
 customerIds: z.array(z.number()).optional(),

  companyId: z.number()  ,
  customerName:z.string().optional()  ,  
   equipmentType:z.string().optional()  , 
    equipmentCategory:z.string().optional()  , 
});
export const ErrorCodeUpdateSchema = z.object({
  approvedBy: z.string(),             
  categoryId: z.number(),              
  createdBy: z.string().optional(),   
  lastUpdatedBy:z.string().optional() ,        
  equipmentTypeId: z.number(),       
  description: z.string(),          
  errorMessage: z.string(),  
  messageType: z.string(),
  errorCode: z.string(),    
  priority: z.number(), 
  status: z.number(),    
  errorId:z.number() .optional()   ,     

 customerId:z.number().optional(),
  companyId: z.number()  ,
  customerName:z.string().optional()  ,  
   equipmentType:z.string().optional()  , 
    equipmentCategory:z.string().optional()  , 
});
export const ErrorSaveSchema = ErrorCodepaySchema;
export const ErrorUpdateSchema = ErrorCodeUpdateSchema.partial();

export type ErrorCodeSaveDTO = z.infer<typeof ErrorSaveSchema>;
export type ErrorcodeupdateDTO = z.infer<typeof ErrorCodeUpdateSchema>;
