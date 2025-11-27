import axios from 'axios'
import { env } from '@/env'

const API_BASE_URL = env.VITE_API_BASE_URL
const API_BASE_COMMON = env.VITE_API_COMMON
const API_DATACOLLECTION = env.VITE_DATACOLLECTION_API
const API_WEBDYN = env.VITE_FTP_SERVICE
const API_DATASTEAM = env.VITE_DATASTREAM_DATACOLLECTION
const API_ENERPARC = env.VITE_ENERPARC_SERVICE
const API_REPORT_SERVICE = env.VITE_REPORT_SERVICE
const API_CURRENCY_DATA_POST_PUT_BASE_URL =
  env.VITE_CURRENCY_DATA_POST_PUT_BASE_URL
const FTP_URL = env.VITE_GET_FTP_URL

const baseUrl = axios.create({
  baseURL: API_BASE_URL,
})

const FTPurl = axios.create({
  baseURL: FTP_URL,
})

const reportUrl = axios.create({
  baseURL: API_REPORT_SERVICE,
})
const Datacollection = axios.create({
  baseURL: API_DATASTEAM,
})
const BaseURLcommon = axios.create({
  baseURL: API_BASE_COMMON,
})
const Datacollect = axios.create({
  baseURL: API_DATACOLLECTION,
})
const analyticsBaseUrl = axios.create({
  baseURL: API_DATACOLLECTION,
})
const Webdyn = axios.create({
  baseURL: API_WEBDYN,
})
const enerparc = axios.create({
  baseURL: API_ENERPARC,
})
const currencyBaseUrl = axios.create({
  baseURL: API_CURRENCY_DATA_POST_PUT_BASE_URL,
})

export {
  baseUrl,
  BaseURLcommon,
  Datacollection,
  Datacollect,
  analyticsBaseUrl,
  Webdyn,
  enerparc,
  reportUrl,
  currencyBaseUrl,
  FTPurl,
}
