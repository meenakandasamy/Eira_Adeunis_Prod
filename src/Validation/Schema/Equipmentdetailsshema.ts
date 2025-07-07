
import { z } from 'zod';


const BaseEquipmentdetailsSchema = z.object({
  siteId: z.number(),
  acCapacity: z.number(),
  dcCapacity: z.number(),
  createdBy: z.number(),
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
  deviceSn:z.string(),
  serialNo: z.string(),
  primaryMapEquip: z.number().optional(), // Optional field for primary equipment mapping
  equipmentadditionalfield: z.array(z.any()) // Empty array or any type
});


export const EquipmentdetailsSaveSchema = BaseEquipmentdetailsSchema;
export const EquipmentdetailsUpdateSchema = BaseEquipmentdetailsSchema.partial();
export type EquipmentdetailsDTOType = z.infer<typeof EquipmentdetailsSaveSchema>;
export type EquipmentdetailsUpdateDTOType = z.infer<typeof EquipmentdetailsUpdateSchema>;
