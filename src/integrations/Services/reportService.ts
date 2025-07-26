import { baseUrl,Webdyn } from './baseUrl'

import {
  ReportSaveSchema,
  ReportUpdateSchema,
} from '@/Validation/Schema/Reportschema'
import type {
  ReportDTOType,
  ReportUpdateDTOType,
} from '@/Validation/Schema/Reportschema'
import { Validator } from '@/Validation/Schema/ValidatorData'

export enum ReportsQuery {
  GET_ALL_REPORTS = 'getAllReports',
    GET_ALL_PARAMETER = 'getallParameter',
    GET_ALL_BLOCK="getBlockReports"

 
}
enum ReportsEndpoints {
  getAllReports = import.meta.env.VITE_REPORT_GETALL,
    getallParameter = import.meta.env.VITE_PARAMETER_LIST_GETALL,
  updateReports = import.meta.env.VITE_Reports_CONFIG_UPDATE,
  addReports = import.meta.env.VITE_Reports_CONFIG_SAVE,
    getBlockReports = import.meta.env. VITE_REPORT_BLOCK_GETALL,
   

  
}
const id = sessionStorage.getItem("userId");
export const FetchAllReportss = async () => {
  try {
    const response = await Webdyn.get(`${ReportsEndpoints.getAllReports}/${id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Reportss:', error.message)
    throw error
  }
}
export const FetchBlockReports = async (Id:Number) => {
  try {
    const response = await Webdyn.get(`${ReportsEndpoints.getBlockReports}/${Id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Reportss:', error.message)
    throw error
  }
}

export const FetchAllParameter = async () => {
  try {
    const response = await Webdyn.get(`${ReportsEndpoints.getallParameter}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Reports values:', error.message);
    throw error;
  }
};

export const UpdateReportsById = async (data: {
  ReportsId: string
  Reports: ReportUpdateDTOType
}) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(ReportUpdateSchema, data.Reports)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.put(
      `${ReportsEndpoints.updateReports}/${data.ReportsId}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating Reports:', error.message)
    throw error
  }
}

export const AddNewReports = async (data: { Reports: ReportDTOType }) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(ReportSaveSchema, data.Reports)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.post(
      `${ReportsEndpoints.addReports}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding Reports:', error.message)
    throw error
  }
}


export const Reportsservices = {
  FetchAllReportss,
FetchAllParameter,
  AddNewReports,
  UpdateReportsById,
  FetchBlockReports

}
