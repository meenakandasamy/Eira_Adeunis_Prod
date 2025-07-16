import { analyticsBaseUrl } from './baseUrl'
import type { AnalyticsPayload } from '@/components/analytics/Analytics'
import { env } from '@/env'

export enum ANALYTICS_QUERY {
  GET_TOTAL_ACTIVE_POWER = 'getTotalActivePower',
  GET_CUMMULATIVE_GENERATION = 'getCummulativeGeneration',
}

enum analyticsEndpoints {
  getTotalActivePower = env.VITE_GET_TOTAL_ACTIVE_POWER as unknown as number,
  getCummulativeGeneration = env.VITE_GET_CUMMULATIVE_GENERATION as unknown as number,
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

export const AnalyticsServices = {
  fetchTotalActivePower,
  fetchCummulativeGeneration,
}
