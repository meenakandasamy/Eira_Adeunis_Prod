import { z } from 'zod';

const PermissionSchema = z.object({

  activityId: z.number(),
  status: z.number(),
  create: z.number(),
  edit: z.number(),
  view: z.number(),
  activityName: z.string(),
});


const RoleBase = z.object({
  roleName: z.string(),
  mapId:z.number(),
  roleId: z.number().optional(),
  description: z.string(),
  status: z.number(),
  createdBy: z.number(),
  lastUpdatedBy: z.number(),
  companyId:z.number(),
  userMap: z.array(PermissionSchema),
});

export const RoleSaveSchema = RoleBase;
export const RoleUpdateSchema = RoleBase.extend({
  userMap: z.array(PermissionSchema),
}).partial();

export type PermissionDTOType = z.infer<typeof PermissionSchema>;
export type RoleDTOType = z.infer<typeof RoleSaveSchema>;
export type RoleUpdateDTOType = z.infer<typeof RoleUpdateSchema>;