import { baseUrl } from './baseUrl'
import type { companyUpdateDTO } from '@/modal/companyDTO'
import { companyUpdateSchema } from '@/Validation/Schema/companySchema'
import { Validator } from '@/Validation/Schema/ValidatorData'

export enum CompanyQuery {
  GET_ALL_COMPANY = 'getAllCompany',
  GET_ALL_SUBSCRIPTION = 'getAllSubscription',
  GET_Company_BY_ID = 'getCompanyById',
}
enum CompanyEndpoints {
  getAllCompany = import.meta.env.VITE_GETALL_COMPANY_CONFIGURATION,
  updateCompany = import.meta.env.VITE_COMPANY_UPDATE,
}

export const FetchAllcompanys = async (Id: any) => {
  try {
    const response = await baseUrl.get(
      `${CompanyEndpoints.getAllCompany}/${Id}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Companys:', error.message)
    throw error
  }
}

export const UpdateCompanyById = async (data: {
  companyId: string
  company: companyUpdateDTO
}) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(companyUpdateSchema, data.company)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.put(
      `${CompanyEndpoints.updateCompany}/${data.companyId}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating Company:', error.message)
    throw error
  }
}

export const Companyservices = {
  FetchAllcompanys,
  UpdateCompanyById,
}
