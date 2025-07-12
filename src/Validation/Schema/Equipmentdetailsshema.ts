
import { z } from 'zod';


export const BaseEquipmentdetailsSchema = z.object({
  siteId: z.number(),
  equipmentId: z.number().optional(),       // optional during create
  dailyGenBasedOn: z.number(),
  dataLoggerId: z.number(),
  energyCounter: z.string(),
  ftpDefDevicesn: z.string(),
  modBusAddress: z.string(),
  deviceSn: z.string(),
  controller: z.string().nullable(),        // nullable field
  prodFlag: z.number(),
  status: z.union([z.number(), z.string()]), // sometimes string "1", sometimes number
  statusMasterId: z.number(),
  lastUpdatedBy: z.number(),


});

export const EquipmentdetailsSaveSchema = BaseEquipmentdetailsSchema;
export const EquipmentdetailsUpdateSchema = BaseEquipmentdetailsSchema.partial();
export type EquipmentdetailsDTOType = z.infer<typeof EquipmentdetailsSaveSchema>;
export type EquipmentdetailsUpdateDTOType = z.infer<typeof EquipmentdetailsUpdateSchema>;
