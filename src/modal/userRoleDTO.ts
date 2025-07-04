export interface RoleActivity {
  mapId: number
  activityId: number
  roleId: number
  activityName: string
  view: number
  edit: number
  create: number
  status: number
  createdDate: number
  lastUpdatedDate: number
}

export interface RoleDTO {
  roleId: number
  roleName: string
  description: string
  status: number
  customerId: number
  companyId: number
  createdBy: number | null
  lastUpdatedBy: number | null
  createdDate: number
  lastUpdatedDate: number
  userName: string | null
  usermap: RoleActivity[]
}
