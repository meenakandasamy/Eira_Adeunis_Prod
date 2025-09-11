
import { z } from 'zod';
const BasecompanySchema = z.object({
  state: z.string(),
  address: z.string(),
  country: z.string(),
  contactPerson: z.string(),
  companyName: z.string().optional(),
  lastUpdatedBy: z.string().optional(),
  logoName: z.string().optional(),
  companyLogoPath: z.string().optional(),
companyWebsite: z.string(),
  mobileNumber: z.string(),
  emailId: z.string().email(),
  status: z.number(),
  companyadditionalfield: z.array(z.any()),
  companyId: z.string().optional(),
});

export const companySaveSchema = BasecompanySchema;
export const companyUpdateSchema = BasecompanySchema.partial();
export type companyDTOType = z.infer<typeof companySaveSchema>;
export type companyUpdateDTOType = z.infer<typeof companyUpdateSchema>;
