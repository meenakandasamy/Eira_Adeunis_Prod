import { z } from 'zod';

export const EquipmentTypeSaveSchema = z.object({
  equipmentType: z.string().min(1, 'Equipment Type is required'),
  description: z.string().optional(),
  status: z.number().min(0).max(1),
  createdBy: z.string().min(1, 'Created By is required'),
  customerIds: z.array(z.number()).optional(),
  companyId: z.number().optional(),
});

export const EquipmentTypeUpdateSchema = z.object({
  equipmentTypeId: z.number().min(1, 'Equipment Type ID is required'),
  equipmentType: z.string().min(1, 'Equipment Type is required'),
  description: z.string().optional(),
  status: z.number().min(0).max(1),
  lastUpdatedBy: z.string().min(1, 'Last Updated By is required'),
  customerIds: z.array(z.number()).optional(),
  companyId: z.number().optional(),
});
