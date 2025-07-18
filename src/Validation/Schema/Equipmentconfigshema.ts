// File: src/Validation/Schema/equipmentconfigschema.ts

import { z } from 'zod';
const BaseEquipmentconfigSchema = z.object({
  siteId: z.number(),
  equipmentId: z.number(),
  dailyGenBasedOn: z.number(),
  dataLoggerId: z.number(),
  energyCounter: z.string(),
  ftpDefDevicesn: z.string(),
  modBusAddress: z.string(),
  deviceSn: z.string(),
  controller: z.string(),
  prodFlag: z.number(),
  status: z.number(),
  device_Sn:z.string(),
  statusMasterName:z.string().optional(),
  dataLoggerName:z.string().optional(),
  statusMasterId: z.number(),
  lastUpdatedBy: z.number()
});


export const EquipmentconfigSaveSchema = BaseEquipmentconfigSchema;
export const EquipmentconfigUpdateSchema = BaseEquipmentconfigSchema.partial();

export type EquipmentconfigDTOType = z.infer<typeof EquipmentconfigSaveSchema>;
export type EquipmentconfigUpdateDTOType = z.infer<typeof EquipmentconfigUpdateSchema>;
