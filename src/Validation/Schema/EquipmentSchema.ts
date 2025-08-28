import { z } from 'zod';

export const EquipmentSaveSchema = z.object({
  sectorTypeId: z.union([z.number(), z.string()]),
  equipmentType: z.string(),
  createdBy: z.union([z.string(), z.number()]),
  manufacturer: z.string(),
  remarks: z.string().optional().default(''),
  status: z.union([z.number(), z.string()]),
  categoryId: z.union([z.number(), z.string()]),
});

export const EquipmentUpdateSchema = z.object({
  equipmentTypeId: z.union([z.number(), z.string()]),
  sectorTypeId: z.union([z.number(), z.string()]).optional(),
  equipmentType: z.string().optional(),
  lastUpdatedBy: z.union([z.string(), z.number()]).optional(),
  manufacturer: z.string().optional(),
  remarks: z.string().optional(),
  status: z.union([z.number(), z.string()]).optional(),
  categoryId: z.union([z.number(), z.string()]).optional(),
});


