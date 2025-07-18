
import { z } from 'zod';


const BaseEquipmentdetailsSchema = z.object({
  siteId: z.number(),
  acCapacity: z.number(),
  dcCapacity: z.number(),
  createdBy: z.number().optional(),
  lastUpdatedBy: z.number().optional(),
  remarks: z.string(),
  status: z.number(),
  displayName: z.string(),
  equipmentCategoryId: z.number(),
  equipmentTypeId: z.number(),
  isPrimaryEquipment: z.number(), 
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
  equipmentCategory: z.string().optional(),
  siteName: z.string().optional(),
  equipmentType: z.string().optional(),
  equipmentId: z.number().optional(),
  primaryMapEquip: z.number().optional(), 
  equipmentadditionalfield: z.array(z.any()) 
});



export const EquipmentdetailsSaveSchema = BaseEquipmentdetailsSchema;
export const EquipmentdetailsUpdateSchema = BaseEquipmentdetailsSchema.partial();
export type EquipmentdetailsDTOType = z.infer<typeof EquipmentdetailsSaveSchema>;
export type EquipmentdetailsUpdateDTOType = z.infer<typeof EquipmentdetailsUpdateSchema>;