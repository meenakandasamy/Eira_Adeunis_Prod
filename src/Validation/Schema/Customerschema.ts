
import { z } from 'zod';
const BaseCustomerSchema = z.object({
  state: z.string().optional(),
  address: z.string(),
  country: z.string(),
  contactPerson: z.string(),
  customerName: z.string().optional(),
  lastUpdatedBy: z.string().optional(),
  customerLogoPath:z.string().optional().nullable(),
  logoName: z.string().optional(),
  image: z.string().optional().nullable(),
  subscriptionId: z.number(),
  customerWebsite: z.string().optional(),
  mobileNumber: z.string(),
  emailId: z.string().email(),
  status: z.number(),
  createdBy: z.string().optional(),
  customeradditionalfield: z.array(z.any()),
  // subscriptionName: z.string().optional(),
  companyId: z.string(),
});

export const CustomerSaveSchema = BaseCustomerSchema;
export const CustomerUpdateSchema = BaseCustomerSchema.partial();
export type CustomerDTOType = z.infer<typeof CustomerSaveSchema>;
export type CustomerUpdateDTOType = z.infer<typeof CustomerUpdateSchema>;
