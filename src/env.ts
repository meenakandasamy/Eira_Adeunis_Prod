import { createEnv } from '@t3-oss/env-core'
import { z } from 'zod'

export const env = createEnv({
  server: {
    SERVER_URL: z.url().optional(),
  },

  /**
   * The prefix that client-side variables must have. This is enforced both at
   * a type-level and at runtime.
   */
  clientPrefix: 'VITE_',

  client: {
    VITE_API_BASE_URL: z.url(),
    VITE_GET_FTP_URL: z.url(),
    VITE_REPORT_SERVICE: z.url(),
    VITE_API_COMMON: z.url(),
    VITE_CURRENCY_DATA_POST_PUT_BASE_URL: z.url(),
    VITE_DATACOLLECTION_API: z.url(),
    VITE_FTP_SERVICE: z.url(),
    VITE_DATASTREAM_DATACOLLECTION: z.url(),
    VITE_ENERPARC_SERVICE: z.url(),

    VITE_ENCRYPT_KEY: z.string().length(32),
    VITE_ENCRYPT_IV: z.string().length(16),

    VITE_SITE_LIST_BASE_USERID: z.string(),
    VITE_STATUS_LIST: z.string(),
    VITE_CUSTOMER_LIST_BASE_COMPANYID: z.string(),

    VITE_GETALL_SITE_CONFIGURATION: z.string(),
    VITE_SUBSCRIPTION_FIND_DETAILS_BY_SITEID: z.string(),
    VITE_SUBSCRIPTION_SAVE_DETAILS: z.string(),
    VITE_SUBSCRIPTION_UPDATE_DETAILS: z.string(),
    VITE_GETALL_SITE_TYPE: z.string(),
    VITE_GETALL_SITE_SECTOR_TYPE: z.string(),
    VITE_GETALL_SITE_TIME_ZONE: z.string(),
    VITE_GETALL_SITE_COUNTRY_LIST: z.string(),
    VITE_COUNTRY_BASE_STATE: z.string(),
    VITE_SITE_UPDATE: z.string(),
    VITE_SITE_SAVE: z.string(),
    VITE_SITE_CAPASITY_UNITS: z.string(),

    VITE_GETALL_CUSTOMER_CONFIGURATION: z.string(),
    VITE_CUSTOMER_SAVE: z.string(),
    VITE_CUSTOMER_UPDATE: z.string(),
    VITE_GETALL_SUBSCRIPTION: z.string(),

    VITE_GETALL_USER_CONFIGURATION: z.string(),
    VITE_USER_SAVE: z.string(),
    VITE_USER_UPDATE: z.string(),
    VITE_USER_ROLE: z.string(),

    VITE_GETALL_EQUIPMENT_DEATILS: z.string(),
    VITE_EQUIPMENT_TYPE_LIST: z.string(),
    VITE_GETALL_EQUIPMENT_DETAILS_ADD: z.string(),
    VITE_GETALL_EQUIPMENT_DETAILS_UPDATE: z.string(),
    VITE_GETALL_EQUIPMENT_PRIMARY_MAP: z.string(),

    VITE_GETALL_STATU_CONFIGURATION: z.string(),
    VITE_STATUS_CONFIG_UPDATE: z.string(),
    VITE_STATUS_CONFIG_SAVE: z.string(),

    VITE_GETALL_ROLE_ACTIVITY: z.string(),
    VITE_ROLE_LIST_CUSTOMERId: z.string(),
    VITE_ROLE_ADD: z.string(),
    VITE_ROLE_UPDATE: z.string(),

    VITE_GET_ALL_CUSTOMERS_BY_COMPANY_ID: z.string(),
    VITE_GET_ALL_CATEGORY_BY_CUSTOMER_ID: z.string(),
    VITE_GET_ALL_EQUIPMENT_TYPE_LIST: z.string(),
    VITE_GET_ALL_STATUS_LIST: z.string(),
    VITE_ADD_ERROR_CODE: z.string(),
    VITE_GET_ERROR_CODE_BY_EQUIP_TYPE: z.string(),

    VITE_GET_SITEDROPDOWN_BY_USERID: z.string(),
    VITE_GET_EQUIPMENT_DROPDOWN_BY_SITEID: z.string(),

    VITE_GET_TOTAL_ACTIVE_POWER: z.string(),
    VITE_GET_CUMMULATIVE_GENERATION: z.string(),
    VITE_GET_SPECIFIC_YIELD_DATA: z.string(),
    VITE_GET_INVERTER_EFFICIENCY: z.string(),
    VITE_GET_DG_PV_DATA: z.string(),
    VITE_GET_PARAMETER_COMPARISON_DATA: z.string(),
    VITE_GET_CO2_DATA: z.string(),
    VITE_GET_DEEMED_GENERATION: z.string(),
    VITE_GET_PERFORMANCE_RATIO: z.string(),
    VITE_GET_REVENUE_DATA: z.string(),
    VITE_GET_YIELD_RANKING: z.string(),

    VITE_GET_PARAMS_USING_DATALOGGERID: z.string(),

    VITE_CATEGORY_GETALL: z.string(),
  },
  /**
   * What object holds the environment variables at runtime. This is usually
   * `process.env` or `import.meta.env`.
   */
  runtimeEnv: import.meta.env,

  /**
   * By default, this library will feed the environment variables directly to
   * the Zod validator.
   *
   * This means that if you have an empty string for a value that is supposed
   * to be a number (e.g. `PORT=` in a ".env" file), Zod will incorrectly flag
   * it as a type mismatch violation. Additionally, if you have an empty string
   * for a value that is supposed to be a string with a default value (e.g.
   * `DOMAIN=` in an ".env" file), the default value will never be applied.
   *
   * In order to solve these issues, we recommend that all new projects
   * explicitly specify this option as true.
   */
  emptyStringAsUndefined: true,
})
