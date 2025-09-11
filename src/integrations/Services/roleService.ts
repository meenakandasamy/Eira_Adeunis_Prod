import { baseUrl } from './baseUrl'

import {
  RoleSaveSchema,
  RoleUpdateSchema,
} from '@/Validation/Schema/roleSchema'
import type {
  RoleDTOType,
  RoleUpdateDTOType,
} from '@/Validation/Schema/roleSchema'
import { Validator } from '@/Validation/Schema/ValidatorData'

export enum RoleQuery {
  GET_ALL_ROLE = 'getAllRole',
  GET_ALL_ACTIVITY = 'getactivity',
}
enum RoleEndpoints {
  getAllRole = import.meta.env.VITE_ROLE_LIST_CUSTOMERId,
    getRolebycompanyid = import.meta.env.VITE_ROLE_LIST_COMPANYId,
  updateRole = import.meta.env.VITE_ROLE_UPDATE,
  addRole = import.meta.env.VITE_ROLE_ADD,
  getactivity = import.meta.env.VITE_GETALL_ROLE_ACTIVITY,
}

export const FetchAllRoles = async (id:number) => {
  try {
    const response = await baseUrl.get(`${RoleEndpoints.getAllRole}/${id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Roles:', error.message)
    throw error
  }
}
export const FetchCompanyId = async (id:number) => {
  try {
    const response = await baseUrl.get(`${RoleEndpoints.getRolebycompanyid}/${id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Roles:', error.message)
    throw error
  }
}
export const FetchAllActivity = async () => {
  try {
    const response = await baseUrl.get(`${RoleEndpoints.getactivity}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Roles:', error.message)
    throw error
  }
}

export const UpdateRoleById = async (data: {
  RoleId: string
  Role: RoleUpdateDTOType
}) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(RoleUpdateSchema, data.Role)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.put(
      `${RoleEndpoints.updateRole}/${data.RoleId}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating Role:', error.message)
    throw error
  }
}

export const AddNewRole = async (data: { Role: RoleDTOType }) => {
  try {
    const parsedData = Validator.parse(RoleSaveSchema, data.Role)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.post(
      `${RoleEndpoints.addRole}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding Role:', error.message)
    throw error
  }
}
export const RoleServices = {
  FetchAllRoles,
  FetchAllActivity,
  AddNewRole,
  UpdateRoleById,
}
