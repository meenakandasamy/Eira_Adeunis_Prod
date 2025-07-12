import axios from 'axios'
import { env } from '@/env'

const API_BASE_URL = env.VITE_API_BASE_URL
const API_BASE_COMMON = env.VITE_API_COMMON

const baseUrl = axios.create({
  baseURL: API_BASE_URL,
})

const BaseURLcommon = axios.create({
  baseURL: API_BASE_COMMON, // ✅ Correct key is `baseURL`
})

export { baseUrl, BaseURLcommon }