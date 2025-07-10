import { z } from 'zod';

export const ErrorCodepaySchema = z.object({
  approvedBy: z.string(),
  categoryId: z.number(),
  createdBy: z.union([z.string(), z.number()]), // since "3" is a string, but might be number elsewhere
  equipmentTypeId: z.number(),
  description: z.string(),
  errorMessage: z.string(),
  messageType: z.string(),
  errorCode: z.string(),
  priority: z.number(),
  status: z.number(),
  customerIds: z.array(z.number()),
});
export const ErrorSaveSchema = ErrorCodepaySchema;
export const ErrorUpdateSchema = ErrorCodepaySchema.partial();

export type ErrorCodeSaveDTO = z.infer<typeof ErrorSaveSchema>;
export type ErrorCodeUpdateDTO = z.infer<typeof ErrorUpdateSchema>;
