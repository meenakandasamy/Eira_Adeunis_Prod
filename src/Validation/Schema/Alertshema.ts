
import { z } from 'zod';


const BaseCustomizeAlertSchema = z.object({
  siteId: z.number(),
  acCapacity: z.number(),
  dcCapacity: z.number(),
  createdBy: z.number().optional(),
  lastUpdatedBy: z.number().optional(),
  remarks: z.string(),
  status: z.number(),
  displayName: z.string(),
  CustomizeAlertCategoryId: z.number(),
  CustomizeAlertTypeId: z.number(),
  isPrimaryCustomizeAlert: z.number(), 
  installationDate: z.string().optional(), 
  warrantyDate: z.string().optional(),
  latitude: z.string(),
  longitude: z.string(),
  noOfComponents: z.number(),
  dcUnits: z.string(),
  acUnits: z.string(),
  serialNo: z.string(),
  deviceSn: z.string().optional(), // Make optional or remove if unused
  contactPerson: z.string().optional(), // Add this if used
  CustomizeAlertCategory: z.string().optional(),
  siteName: z.string().optional(),
  CustomizeAlertType: z.string().optional(),
  CustomizeAlertId: z.number().optional(),
  primaryMapEquip: z.number().optional(), 
  CustomizeAlertadditionalfield: z.array(z.any()) 
});



export const CustomizeAlertSaveSchema = BaseCustomizeAlertSchema;
export const CustomizeAlertUpdateSchema = BaseCustomizeAlertSchema.partial();
export type CustomizeAlertDTOType = z.infer<typeof CustomizeAlertSaveSchema>;
export type CustomizeAlertUpdateDTOType = z.infer<typeof CustomizeAlertUpdateSchema>;