import { baseUrl,Webdyn,reportUrl } from './baseUrl'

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
  updateReports = import.meta.env.VITE_REPORT_UPDATE,
  addReports = import.meta.env.VITE_REPORT_SAVE,
    getBlockReports = import.meta.env. VITE_REPORT_BLOCK_GETALL,
     getBlockReportdownload = import.meta.env.VITE_REPORT_DOWNLOAD,
      basestart = import.meta.env.VITE_REPORT_SERVICE
   

  
}

export const FetchAllReportss = async (Id:number) => {
  console.log(Id);
  
  try {
    const response = await reportUrl.get(`${ReportsEndpoints.getAllReports}/${Id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Reportss:', error.message)
    throw error
  }
}
export const FetchReportDownload = async (Id: number) => {
  // 1. Open the window IMMEDIATELY so the browser sees it as a user action
  const newWindow = window.open("about:blank", "_blank");

  if (!newWindow) {
    console.error("Popup blocked! Please allow popups for this site.");
    return;
  }

  try {
    const url = `${ReportsEndpoints.basestart}${ReportsEndpoints.getBlockReportdownload}/${Id}`;
    
    // 2. Now that the window is already open, just change its URL
    newWindow.location.href = url;

  } catch (error: any) {
    console.error("Error fetching Reports:", error.message);
    // 3. Close the blank window if something goes wrong
    newWindow.close();
    throw error;
  }
};


export const FetchBlockReports = async (Id:Number) => {
  try {
    const response = await reportUrl.get(`${ReportsEndpoints.getBlockReports}/${Id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Reportss:', error.message)
    throw error
  }
}

export const FetchAllParameter = async () => {
  try {
    const response = await reportUrl.get(`${ReportsEndpoints.getallParameter}`);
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
    const response = await reportUrl.put(
      `${ReportsEndpoints.updateReports}/${data.ReportsId}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating Reports:', error.message)
    throw error
  }
}

export const AddNewReports = async (data: { report: ReportDTOType }) => {
  try {
    const parsedData = Validator.parse(ReportSaveSchema, data.report)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await reportUrl.post(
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
  FetchBlockReports,
  FetchReportDownload

}
