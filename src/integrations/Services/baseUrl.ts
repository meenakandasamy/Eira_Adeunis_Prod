import axios from 'axios'
import { env } from '@/env'

const API_BASE_URL = env.VITE_API_BASE_URL
const API_BASE_COMMON = env.VITE_API_COMMON
const API_DATACOLLECTION = env.VITE_DATACOLLECTION_API

const baseUrl = axios.create({
  baseURL: API_BASE_URL,
})

const BaseURLcommon = axios.create({
  baseURL: API_BASE_COMMON, // ✅ Correct key is `baseURL`
})
const Datacollect = axios.create({
  baseURL: API_DATACOLLECTION, // ✅ Correct key is `baseURL`
})
const analyticsBaseUrl = axios.create({
  baseURL: API_DATACOLLECTION,
})
export { baseUrl, BaseURLcommon ,Datacollect,analyticsBaseUrl}
