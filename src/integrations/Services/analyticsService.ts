import { analyticsBaseUrl, baseUrl } from './baseUrl'
import type {
  AnalyticsPayload,
  Param,
} from '@/components/analytics/AnalyticsConstants'
import { env } from '@/env'

export enum ANALYTICS_QUERY {
  GET_TOTAL_ACTIVE_POWER = 'getTotalActivePower',
  GET_CUMMULATIVE_GENERATION = 'getCummulativeGeneration',
  GET_SPECIFIC_YIELD = 'getSpecificYield',
  GET_ENERGY_PERFORMANCE = 'getEnergyPerformance',
  GET_DG_PV_DATA = 'getDgPvData',
  GET_ACTIVE_POWER = 'getActivePower',
  GET_CO2_DATA = 'getCo2Data',
  GET_DEEMED_GENERATION = 'getDeemedGeneration',
  GET_PERFORAMANCE_RATIO = 'getPerformanceRatio',
  GET_PARAMETER_COMPARISON_DATA = 'getParameterComparisonData',
  GET_STRING_CURRENT = 'getStringCurrent',
  GET_REVENUE_GENERATION = 'getRevenueGeneration',
  GET_YIELD_RANKING = 'getYieldRanking',
  // Utility Functions
  GET_PARAMS_WITH_LOGGER_ID = 'getParamsWithLoggerId',
}

enum analyticsEndpoints {
  getTotalActivePower = env.VITE_GET_TOTAL_ACTIVE_POWER as unknown as number,
  getCummulativeGeneration = env.VITE_GET_CUMMULATIVE_GENERATION as unknown as number,
  getSpecificYield = env.VITE_GET_SPECIFIC_YIELD_DATA as unknown as number,
  getInverterEfficiency = env.VITE_GET_INVERTER_EFFICIENCY as unknown as number,
  getDgPvData = env.VITE_GET_DG_PV_DATA as unknown as number,
  getParameterComparisonData = env.VITE_GET_PARAMETER_COMPARISON_DATA as unknown as number,
  getCo2Data = env.VITE_GET_CO2_DATA as unknown as number,
  getDeemedGeneration = env.VITE_GET_DEEMED_GENERATION as unknown as number,
  getPerformanceRatio = env.VITE_GET_PERFORMANCE_RATIO as unknown as number,
  getRevenueGeneration = env.VITE_GET_REVENUE_DATA as unknown as number,
  getYieldRanking = env.VITE_GET_YIELD_RANKING as unknown as number,
  // Utility Functions
  getParamsUsingDataloggerId = env.VITE_GET_PARAMS_USING_DATALOGGERID as unknown as number,
}

const fetchTotalActivePower = async (payload: AnalyticsPayload) => {
  try {
    const response = await analyticsBaseUrl.post(
      `${analyticsEndpoints.getTotalActivePower}`,
      payload,
    )
    return response.data
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Failed to fetch total active power',
    )
  }
}

const fetchCummulativeGeneration = async (payload: AnalyticsPayload) => {
  try {
    const response = await analyticsBaseUrl.post(
      `${analyticsEndpoints.getCummulativeGeneration}`,
      payload,
    )
    return response.data
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Failed to fetch cummulative generation',
    )
  }
}

const fetchSpecificYield = async (payload: AnalyticsPayload) => {
  try {
    const response = await analyticsBaseUrl.post(
      `${analyticsEndpoints.getSpecificYield}`,
      payload,
    )
    return response.data
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Failed to fetch specific yield',
    )
  }
}

const fetchInverterEfficiency = async (payload: AnalyticsPayload) => {
  try {
    const response = await analyticsBaseUrl.post(
      `${analyticsEndpoints.getInverterEfficiency}`,
      payload,
    )
    return response.data
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Failed to fetch energy performance',
    )
  }
}

const fetchDgPvData = async (payload: AnalyticsPayload) => {
  try {
    const response = await analyticsBaseUrl.post(
      `${analyticsEndpoints.getDgPvData}`,
      payload,
    )
    return response.data
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Failed to fetch dg pv data',
    )
  }
}

export const fetchParameterComparisonData = async (
  payload: AnalyticsPayload,
) => {
  try {
    const response = await analyticsBaseUrl.post(
      `${analyticsEndpoints.getParameterComparisonData}`,
      payload,
    )
    return response.data
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message ||
        'Failed to fetch parameter comparison data',
    )
  }
}

const fetchCo2Data = async (payload: AnalyticsPayload) => {
  try {
    const response = await analyticsBaseUrl.post(
      `${analyticsEndpoints.getCo2Data}`,
      payload,
    )
    return response.data
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Failed to fetch co2 data')
  }
}

const fetchDeemedGeneration = async (payload: AnalyticsPayload) => {
  try {
    const response = await analyticsBaseUrl.post(
      `${analyticsEndpoints.getDeemedGeneration}`,
      payload,
    )
    return response.data
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Failed to fetch deemed generation',
    )
  }
}

const fetchPerformanceRatio = async (payload: AnalyticsPayload) => {
  try {
    const response = await analyticsBaseUrl.post(
      `${analyticsEndpoints.getPerformanceRatio}`,
      payload,
    )
    return response.data
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Failed to fetch performance ratio',
    )
  }
}

const fetchRevenueGenerationData = async (payload: AnalyticsPayload) => {
  try {
    const response = await analyticsBaseUrl.post(
      `${analyticsEndpoints.getRevenueGeneration}`,
      payload,
    )
    return response.data
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Failed to fetch revenue data',
    )
  }
}

const fetchYieldRanking = async (payload: AnalyticsPayload) => {
  try {
    const response = await analyticsBaseUrl.post(
      `${analyticsEndpoints.getYieldRanking}`,
      payload,
    )
    return response.data
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Failed to fetch yield ranking',
    )
  }
}

// Utility Functions
const fetchParamsUsingDataloggerId = async (payload: {
  dataloggerId: Array<number>
}): Promise<Array<Param> | null> => {
  try {
    const response = await baseUrl.post(
      `${analyticsEndpoints.getParamsUsingDataloggerId}`,
      payload,
    )
    return response.data.filter(
      (param: Param) => param.stdParameterName !== 'Dummy',
    )
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message ||
        'Failed to fetch params using datalogger id',
    )
  }
}

export const AnalyticsServices = {
  fetchTotalActivePower,
  fetchCummulativeGeneration,
  fetchSpecificYield,
  fetchInverterEfficiency,
  fetchDgPvData,
  fetchParameterComparisonData,
  fetchCo2Data,
  fetchDeemedGeneration,
  fetchPerformanceRatio,
  fetchRevenueGenerationData,
  fetchYieldRanking,
  // Utility Functions
  fetchParamsUsingDataloggerId,
}
