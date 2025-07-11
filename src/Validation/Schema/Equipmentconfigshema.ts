// File: src/Validation/Schema/equipmentconfigschema.ts

import { z } from 'zod';

const BaseEquipmentconfigSchema = z.object({
  siteName: z.string(),
  displayName: z.string(),
  dailyGeneration: z.string(),
  serialNo: z.string(),
  modbusAddress: z.string(),
  productionFlag: z.string(),
  controller: z.string(),
  dataLogger: z.string(),
  statusMaster: z.string(),
  createdDate: z.string(),
  status: z.union([z.literal('Active'), z.literal('Inactive')]),
  equipmentConfigId: z.number().optional(),
  createdBy: z.number().optional(),
  lastUpdatedBy: z.number().optional(),
});

export const EquipmentconfigSaveSchema = BaseEquipmentconfigSchema;
export const EquipmentconfigUpdateSchema = BaseEquipmentconfigSchema.partial();

export type EquipmentconfigDTOType = z.infer<typeof EquipmentconfigSaveSchema>;
export type EquipmentconfigUpdateDTOType = z.infer<typeof EquipmentconfigUpdateSchema>;
