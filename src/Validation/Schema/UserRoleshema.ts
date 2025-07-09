import { z } from 'zod'

export const RoleActivitySchema = z.object({
  mapId: z.number(),
  activityId: z.number(),
  roleId: z.number(),
  activityName: z.string(),
  view: z.number(),
  edit: z.number(),
  create: z.number(),
  status: z.number(),
  createdDate: z.number(),
  lastUpdatedDate: z.number(),
})
2
export const RoleSchema = z.object({
  roleId: z.number(),
  roleName: z.string().min(1),
  description: z.string().optional(),
  status: z.number(),
  customerId: z.number(),
  companyId: z.number(),
  createdBy: z.number().nullable(),
  lastUpdatedBy: z.number().nullable(),
  createdDate: z.number(),
  lastUpdatedDate: z.number(),
  userName: z.string().nullable(),
  usermap: z.array(RoleActivitySchema),
})

export type RoleFormValues = z.infer<typeof RoleSchema>
