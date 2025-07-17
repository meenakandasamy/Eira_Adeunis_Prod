import axios from 'axios'
import { env } from '@/env'

const API_BASE_URL = env.VITE_API_BASE_URL
const ANALYTICS_API_BASE_URL = env.VITE_DATACOLLECTION_API

const baseUrl = axios.create({
  baseURL: API_BASE_URL,
})

const analyticsBaseUrl = axios.create({
  baseURL: ANALYTICS_API_BASE_URL,
})

export { baseUrl, analyticsBaseUrl }
