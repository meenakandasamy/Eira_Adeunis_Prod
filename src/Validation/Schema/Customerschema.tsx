import { z } from 'zod';
const BaseCustomerSchema = z.object({
  createdDate: z.string().optional(),
  lastUpdatedDate: z.string().optional(),
  CustomerId: z.number().optional(),
  CustomerName: z.string(),
  CustomerCategory: z.string(),
  description: z.string(),
  hsnCode: z.string(),
  unitPrice: z.number(),
  vendorId: z.number(),
  vendorName: z.string().optional(),
  createdBy: z.number(),
  lastUpdatedBy: z.number(),
  status: z.number(),
});

export const CustomerSaveSchema = BaseCustomerSchema;
export const CustomerUpdateSchema = BaseCustomerSchema.partial();
export type CustomerDTOType = z.infer<typeof CustomerSaveSchema>;
export type CustomerUpdateDTOType = z.infer<typeof CustomerUpdateSchema>;
