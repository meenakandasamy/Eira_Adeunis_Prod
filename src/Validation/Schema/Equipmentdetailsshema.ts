
import { z } from 'zod';


const BaseEquipmentdetailsSchema = z.object({
  acCapacity: z.number(),
  dcCapacity: z.number(),
  createdBy: z.number().optional(),
  acUnits: z.string(),
  dcUnits: z.string(),
  siteId: z.number(),
  remarks:  z.string().optional(),
  status: z.number(),
  displayName: z.string(),
  installationDate: z.string().optional(),
  warrantyDate: z.string().optional(),
  serialNo:z.string().optional(),
  equipmentId: z.number().optional(),
  equipmentCategory: z.string().optional(),
  equipmentType: z.string().optional(),
  siteName: z.string().optional(),
  equipmentCategoryId: z.number().optional(),
  equipmentTypeId: z.number().optional(),
  lastUpdatedBy: z.number().optional(),   
 // isPrimaryEquipment: z.number().optional(),
 // primaryMapEquip: z.number().nullable().optional(),
});




export const EquipmentdetailsSaveSchema = BaseEquipmentdetailsSchema;
export const EquipmentdetailsUpdateSchema = BaseEquipmentdetailsSchema.partial();
export type EquipmentdetailsDTOType = z.infer<typeof EquipmentdetailsSaveSchema>;
export type EquipmentdetailsUpdateDTOType = z.infer<typeof EquipmentdetailsUpdateSchema>;