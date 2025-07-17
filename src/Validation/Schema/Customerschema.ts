
import { z } from 'zod';
const BaseCustomerSchema = z.object({
 state: z.string(),
  address: z.string(),
  country: z.string(),
  contactPerson: z.string(),
  customerName: z.string().optional(),
  lastUpdatedBy: z.string(), 
  logoName: z.string().optional(),
  customerLogoPath: z.string(), 
  subscriptionId: z.number().optional(),
  customerWebsite: z.string(),
  mobileNumber: z.string(),
  emailId: z.string().email(),
 status: z.union([z.string(), z.number()]),
  createdBy: z.string(),
  customeradditionalfield: z.array(z.any()),
  subscriptionName: z.string().optional(),
  companyId:z.string(),

});

export const CustomerSaveSchema = BaseCustomerSchema;
export const CustomerUpdateSchema = BaseCustomerSchema.partial();
export type CustomerDTOType = z.infer<typeof CustomerSaveSchema>;
export type CustomerUpdateDTOType = z.infer<typeof CustomerUpdateSchema>;
