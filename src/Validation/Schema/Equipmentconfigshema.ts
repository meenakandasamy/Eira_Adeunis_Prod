// File: src/Validation/Schema/equipmentconfigschema.ts

import { z } from 'zod';

const BaseEquipmentconfigSchema = z.object({
  siteName: z.string(),
  displayName: z.string(),
 dailyGenBasedOn: z.number(),
  serialNo: z.string(),
  modBusAddress: z.string(),
  prodFlag: z.string(), // Number as string for dropdown
    ftpDefDevicesn: z.string(),
  controller: z.string(),
  dataLoggerID: z.string(),
  statusMasterID: z.string(),
  siteId:z.number(),
  createdDate: z.string(),
  energyCounter:z.string(), // 1 = Yes, 0 = No
  status: z.number(),
  equipmentId: z.number().optional(),
  createdBy: z.number().optional(),
  lastUpdatedBy: z.number().optional(),
});


export const EquipmentconfigSaveSchema = BaseEquipmentconfigSchema;
export const EquipmentconfigUpdateSchema = BaseEquipmentconfigSchema.partial();

export type EquipmentconfigDTOType = z.infer<typeof EquipmentconfigSaveSchema>;
export type EquipmentconfigUpdateDTOType = z.infer<typeof EquipmentconfigUpdateSchema>;
