import { baseUrl } from './baseUrl'

import {
standardparameterSaveSchema,
standardparameterUpdateSchema
} from '@/Validation/Schema/standardshema '
import type {
  standardparameterDTOType,
  standardparameterUpdateDTOType,
} from '@/Validation/Schema/standardshema '
import { Validator } from '@/Validation/Schema/ValidatorData'

export enum standardparameterQuery {
  GET_ALL_STANDARDPARAMETER = 'getAllstandardparameter',
 
}
enum standardparameterEndpoints {
  getAllstandardparameter = import.meta.env.VITE_GETALL_STANDARDPARAMETER,
  updatestandardparameter = import.meta.env.VITE_STANDARDPARAMETER_UPDATE,
  addstandardparameter = import.meta.env.VITE_STANDARDPARAMETER_SAVE,
  
}
const id = sessionStorage.getItem("companyId");
export const FetchAllstandardparameters = async () => {
  try {
    const response = await baseUrl.get(`${standardparameterEndpoints.getAllstandardparameter}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching standardparameters:', error.message)
    throw error
  }
}



export const UpdatestandardparameterById = async (data: {
  StandardparameterId: string
  Standardparameter: standardparameterUpdateDTOType
}) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(standardparameterUpdateSchema, data.Standardparameter)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.put(
      `${standardparameterEndpoints.updatestandardparameter}/${data.StandardparameterId}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating standardparameter:', error.message)
    throw error
  }
}

export const AddNewstandardparameter = async (data: { Standardparameter: standardparameterDTOType }) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(standardparameterSaveSchema, data.Standardparameter)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.post(
      `${standardparameterEndpoints.addstandardparameter}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding standardparameter:', error.message)
    throw error
  }
}


export const standardparameterServices = {
  FetchAllstandardparameters,
  AddNewstandardparameter,
  UpdatestandardparameterById,

}
