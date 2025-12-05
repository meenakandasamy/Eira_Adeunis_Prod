import { z } from 'zod';

const PermissionSchema = z.object({

  activityId: z.number(),
  status: z.number(),
  create: z.number(),
  edit: z.number(),
  view: z.number(),
  mapId:z.number().optional(),
});


const RoleBase = z.object({
  roleName: z.string(),
  description: z.string(),
  status: z.number(),
  roleId:z.number().optional(),
  createdBy: z.number(),
  lastUpdatedBy: z.number().optional(),
  companyId:z.number(),
  customerId:z.number().optional(),
  userMap: z.array(PermissionSchema),
});

export const RoleSaveSchema = RoleBase;
export const RoleUpdateSchema = RoleBase.extend({
  userMap: z.array(PermissionSchema),
}).partial();

export type PermissionDTOType = z.infer<typeof PermissionSchema>;
export type RoleDTOType = z.infer<typeof RoleSaveSchema>;
export type RoleUpdateDTOType = z.infer<typeof RoleUpdateSchema>;