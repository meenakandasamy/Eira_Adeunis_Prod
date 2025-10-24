import { format } from 'date-fns'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { UseMutationResult } from '@tanstack/react-query'
import type { DateRange } from 'react-day-picker'
import type { YAxisConfigItem } from '../chart/ChartWrapper'
import type { SeriesConfigItem } from '../chart/SeriesDataGenerator'
import { transformDataForSpecificYield } from '@/utils/common/analyticsHelper'
import { AnalyticsServices } from '@/integrations/Services/analyticsService'

enum METRIC_TYPE {
  DAILY_GENERATION = 'daily_generation',
  SPECIFIC_YIELD = 'specific_yield',
  SPECIFIC_YIELD_HEATMAP = 'specific_yield_heatmap',
  SPECIFIC_YIELD_VS_IRRADIATION = 'specific_yield_vs_irradiation',
  INVERTER_EFFICIENCY = 'inverter_efficiency',
  ACTUAL_VS_EXPECTED = 'actual_vs_expected',
  CO2_AVOIDANCE = 'co2_avoidance',
  DG_PV_GRID_MANAGEMENT = 'dg_pv_grid_management',
  FUEL_CONSUMPTION = 'fuel_consumption',
  CAPACITY_UTILIZATION_FACTOR = 'capacity_utilization_factor',
  DEEMED_GENERATION = 'deemed_generation',
  SET_POINT = 'set_point',
  STRING_CURRENT = 'string_current',
  STRING_CURRENT_HEATMAP = 'string_current_heatmap',
  STRING_CURRENT_AVERAGE = 'string_current_average',
  ACTIVE_POWER = 'active_power',
  PERFORMANCE_RATIO = 'performance_ratio',
  EXPECTED_DEVIATION = 'expected_deviation',
  REVENUE_GENERATION = 'revenue_generation',
  EXPORT_TOTAL_ENERGY = 'export_total_energy',
  DAILY_GENERATION_TEB = 'daily_generation_teb',
  PARAMETER_COMPARISON = 'parameter_comparison',
  INVERTER_YIELD_RANKING = 'Inverter_yield_ranking',
}

const METRIC_TYPE_LABELS: Partial<Record<METRIC_TYPE, string>> = {
  [METRIC_TYPE.DAILY_GENERATION]: 'Daily Generation',
  [METRIC_TYPE.SPECIFIC_YIELD]: 'Specific Yield',
  [METRIC_TYPE.INVERTER_EFFICIENCY]: 'Inverter Efficiency',
  [METRIC_TYPE.ACTIVE_POWER]: 'Active Power',
  [METRIC_TYPE.CO2_AVOIDANCE]: 'CO2 Avoidance',
  [METRIC_TYPE.DG_PV_GRID_MANAGEMENT]: 'DG PV Grid Management',
  [METRIC_TYPE.DEEMED_GENERATION]: 'Deemed Generation',
  [METRIC_TYPE.STRING_CURRENT]: 'String Current',
  [METRIC_TYPE.PERFORMANCE_RATIO]: 'Performance Ratio',
  [METRIC_TYPE.INVERTER_YIELD_RANKING]: 'Inverter Yield Ranking',
  [METRIC_TYPE.REVENUE_GENERATION]: 'Revenue Generation',
}

enum CHART_TYPE {
  BAR = 'bar',
  LINE = 'line',
  BAR_RACE = 'bar_race',
}

enum RANGE_TYPE {
  DAILY = 'today',
  WEEKLY = 'this_week',
  THIS_MONTH = 'this_month',
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
  CUSTOM = 'custom',
  LAST_7_DAYS = 'last_7_days',
  LAST_30_DAYS = 'last_30_days',
}

interface Site {
  siteId: number
  siteName: string
  energyGenBasedOn: number
  siteFrequency: number | null
  installationCapacity: number
  latitude: string
  longitude: string
  sldImagePath: string | null
  domain: string
  energyFlag: number
}

interface Equipment {
  equipmentCategory: string
  fuelConsumption: number | null
  displayName: string
  acCapacity: number
  dailyGenBasedOn: number
  dataLoggerId: number
  equipmentCategoryId: number
  siteId: number
  equipmentId: number
  dcCapacity: number
}

interface Metric {
  label: string
  value: string
}

type AnalyticsPayload = {
  fromDate: string
  toDate: string
  siteId: number
  domain: string
  capacity: number
  energyGenBasedOn: number
  equipmentIds: Array<number>
  equipmentIdAndCapacity?: Array<{ equipmentId: number; capacity: number }>
  parameters: Array<string | null>
  range: 'daily' | 'custom' | 'yearly' | 'yearlyCum'
  timeperiod: RANGE_TYPE
  energyFlag: number
  intervalMins: number
  GraphType: string
}

interface Param {
  stdId: number
  stdParameterName: string
  stdUom: string
}

interface OutputMaps {
  dataloggerIdToequipMap: Record<number, Array<string>>
  catgoryAndEquipmap: Record<string, Array<string>>
  dataloggerIdToParamsMap: Record<number, Array<string>>
}

type GroupedCategoryMap = Record<string, Array<string>>

type EquipmentMaps = {
  dataloggerIdToequipMap: Record<number, Array<string>>
  catgoryAndEquipmap: Record<string, Array<string>>
  dataloggerIdToParamsMap: Record<number, Array<string>>
  categoryToParamsMap: Record<string, Array<string>>
}

type EquipParamMap = Record<string, Array<string>>

type ChartConfig = {
  seriesConfig: Array<SeriesConfigItem>
  yAxis: Array<YAxisConfigItem>
}

/**
 * Custom hook to handle mutations for fetching parameter comparison data.
 *
 * @param {string} key - The unique key for the mutation.
 * @returns {UseMutationResult<any, any, AnalyticsPayload, unknown>} The mutation result object, which includes
 * mutation status, data, error, and the function to trigger the mutation.
 *
 * @description This hook uses `useMutation` to manage asynchronous operations for fetching parameter comparison
 * data from the server. It handles errors by logging them to the console.
 */
const useParameterComparisonMutation = (
  key: string,
): UseMutationResult<any, any, AnalyticsPayload, unknown> => {
  return useMutation({
    mutationFn: (payload: AnalyticsPayload) => {
      return AnalyticsServices.fetchParameterComparisonData(payload)
    },
    mutationKey: [key],
    onError: (error: any) => {
      console.error(error)
    },
  })
}

type ParameterMap = Record<string, Array<string>>

/**
 * Extracts a list of unique input current parameters from the given map of
 * categories to parameters. The list only includes parameters that start with
 * "InputCurrent_" followed by two digits and a space, and are sorted in
 * alphabetical order.
 *
 * @param {ParameterMap} data - The map of categories to parameters.
 * @returns {string[]} - The list of unique input current parameters.
 */
function extractUniqueInputCurrentParams(data: ParameterMap): Array<string> {
  const result = new Set<string>()

  for (const category in data) {
    if (category.toLowerCase().includes('inverter')) {
      const params = data[category]

      for (const param of params) {
        if (/^InputCurrent_\d{2} \(\w+\)/.test(param)) {
          const name = param.split(' ')[0]
          result.add(name)
        }
      }
    }
  }

  return Array.from(result).sort()
}

export const rangeMap: Record<
  RANGE_TYPE,
  'daily' | 'custom' | 'yearly' | 'yearlyCum'
> = {
  today: 'daily',
  this_week: 'custom',
  this_month: 'custom',
  last_7_days: 'custom',
  last_30_days: 'custom',
  monthly: 'yearly',
  yearly: 'yearlyCum',
  custom: 'custom',
}

/**
 * Creates an AnalyticsPayload object from the given state.
 *
 * @param {Object} options Object containing the following properties:
 *   - selectedSite: string | null - Selected site ID
 *   - sites: Array<Site> - Array of site objects
 *   - equipmentList: Array<Equipment> - Array of equipment objects
 *   - selectedEquipments: Array<string> - Array of selected equipment display names
 *   - dateRange: DateRange - Object containing from and to dates
 *   - selectedMetric: string | null - Selected metric
 *   - rangeType: RangeType - Selected range type
 *
 * @returns {AnalyticsPayload | null} - AnalyticsPayload object or null if input is invalid
 */
const createPayloadFromState = ({
  selectedSite,
  sites,
  equipmentList,
  selectedEquipments,
  dateRange,
  selectedMetric,
  selectedParams,
  rangeType,
  categoryToParamsMap,
}: {
  selectedSite: string | null
  sites: Array<Site>
  equipmentList: Array<Equipment> | null
  selectedEquipments: Array<string>
  dateRange: DateRange
  selectedMetric: string | null
  selectedParams: Array<string>
  rangeType: RANGE_TYPE
  categoryToParamsMap: Record<string, Array<string>>
}): AnalyticsPayload | null => {
  try {
    if (!selectedSite || !selectedMetric || !dateRange.from || !dateRange.to) {
      console.error('Invalid input: missing Site, Metric, or Date Range')
      return null
    }

    if (
      (selectedParams.length === 0 || selectedEquipments.length === 0) &&
      selectedMetric === METRIC_TYPE.PARAMETER_COMPARISON
    ) {
      toast.warning('Please select at least one equipment and parameter')
      return null
    }

    const selectedSiteData = sites.find(
      (site) => site.siteId === Number(selectedSite),
    )!

    // if (!selectedSiteData) {
    //   toast.warning(`No site data found for selected site.`)
    //   return null
    // }

    // Determine equipment IDs
    let selectedEquipmentIds: Array<number> = []

    const includeMeterSensorAndInv = [
      METRIC_TYPE.DAILY_GENERATION,
      METRIC_TYPE.DEEMED_GENERATION,
      METRIC_TYPE.REVENUE_GENERATION,
    ]

    if (equipmentList === null || equipmentList.length === 0) return null

    if (includeMeterSensorAndInv.includes(selectedMetric as METRIC_TYPE)) {
      selectedEquipmentIds = equipmentList
        .filter((equipment) =>
          [
            'Weather Station',
            'Energy Meter',
            'String Inverter',
            'Central Inverter',
          ].includes(equipment.equipmentCategory),
        )
        .map((equipment) => equipment.equipmentId)
    } else {
      selectedEquipmentIds = equipmentList
        .filter((equipment) =>
          selectedEquipments.includes(equipment.displayName),
        )
        .map((equipment) => equipment.equipmentId)
    }
    // Create base payload
    const payload: AnalyticsPayload = {
      fromDate: format(dateRange.from, 'yyyy-MM-dd'),
      toDate: format(dateRange.to, 'yyyy-MM-dd'),
      siteId: selectedSiteData.siteId,
      domain: selectedSiteData.domain,
      capacity: selectedSiteData.installationCapacity,
      energyGenBasedOn: selectedSiteData.energyGenBasedOn,
      equipmentIds: [...selectedEquipmentIds],
      parameters:
        selectedMetric === METRIC_TYPE.ACTIVE_POWER
          ? ['ActivePower']
          : selectedMetric === METRIC_TYPE.STRING_CURRENT
            ? extractUniqueInputCurrentParams(categoryToParamsMap)
            : extractParamNames(selectedParams),
      range: rangeMap[rangeType],
      timeperiod: rangeType,
      energyFlag: selectedSiteData.energyFlag || 0,
      intervalMins: selectedSiteData.siteFrequency ?? 5,
      GraphType: selectedMetric,
    }

    // Add equipmentIdAndCapacity if required by metric type
    const capRequiredMetrics = [
      METRIC_TYPE.SPECIFIC_YIELD,
      METRIC_TYPE.SPECIFIC_YIELD_HEATMAP,
      METRIC_TYPE.PERFORMANCE_RATIO,
      METRIC_TYPE.SPECIFIC_YIELD_VS_IRRADIATION,
      METRIC_TYPE.INVERTER_YIELD_RANKING,
    ]

    const requiresEquipmentCapacity = capRequiredMetrics.includes(
      selectedMetric as METRIC_TYPE,
    )

    if (requiresEquipmentCapacity) {
      const equipmentIdAndCapacity =
        transformDataForSpecificYield(equipmentList)
      payload.equipmentIdAndCapacity = equipmentIdAndCapacity

      const additionalIds = equipmentIdAndCapacity.map(
        (item) => item.equipmentId,
      )
      payload.equipmentIds.push(...additionalIds)
    }

    const setRangeToCustomForMetrics = [
      METRIC_TYPE.CO2_AVOIDANCE,
      METRIC_TYPE.PERFORMANCE_RATIO,
      METRIC_TYPE.REVENUE_GENERATION,
    ]

    const setRangeToDailyForMetrics = [METRIC_TYPE.INVERTER_YIELD_RANKING]

    // Set Custom range for specific metric
    if (
      setRangeToCustomForMetrics.includes(selectedMetric as METRIC_TYPE) &&
      payload.range === rangeMap[RANGE_TYPE.DAILY]
    ) {
      payload.range = 'custom'
    } else if (
      setRangeToDailyForMetrics.includes(selectedMetric as METRIC_TYPE)
    ) {
      payload.range = 'daily'
    }

    return payload
  } catch (error) {
    console.error('Error creating analytics payload:', error)
    return null
  }
}

/**
 * Transforms the input data to match the requirements for a specific metric.
 *
 * @param {Object} params - The parameters for the transformation.
 * @param {Array<any>} params.data - The input data array to be transformed.
 * @param {string} params.metric - The metric type to determine the transformation logic.
 * @param {Array<Equipment>} params.equipmentList - The list of equipment objects to find the equipment name.
 * @returns {Array<any>} The transformed data based on the metric type.
 */
const transformData = ({
  data,
  metric,
  equipmentList,
}: {
  data: any
  metric: string
  equipmentList: Array<Equipment>
}) => {
  const allowDirectEqupMap = [
    METRIC_TYPE.SPECIFIC_YIELD,
    METRIC_TYPE.INVERTER_EFFICIENCY,
    METRIC_TYPE.ACTIVE_POWER,
    METRIC_TYPE.PARAMETER_COMPARISON,
    METRIC_TYPE.STRING_CURRENT,
    METRIC_TYPE.INVERTER_YIELD_RANKING,
  ]

  if (allowDirectEqupMap.includes(metric as METRIC_TYPE)) {
    return data.map((item: any) => ({
      ...item,
      equipmentName:
        equipmentList.find(
          (equipment) =>
            equipment.equipmentId === item.equipmentId ||
            item.EquipmentId === equipment.equipmentId,
        )?.displayName || 'Unknown',
      equipmentCategory:
        equipmentList.find(
          (equipment) =>
            equipment.equipmentId === item.equipmentId ||
            item.EquipmentId === equipment.equipmentId,
        )?.equipmentCategory || 'Unknown',
    }))
  } else if (metric === METRIC_TYPE.DG_PV_GRID_MANAGEMENT) {
    type MeterEntry = {
      todayEnergy: number
      timeStamp: string
    }

    type InputData = {
      [key: string]: Array<MeterEntry> | null | undefined
    }

    type CombinedEntry = {
      timeStamp: string
      [key: string]: number | string
    }

    function transformByTimeStamp(input: InputData): Array<CombinedEntry> {
      const timeStampMap = new Map<string, CombinedEntry>()

      for (const [meterKey, entries] of Object.entries(input)) {
        if (!Array.isArray(entries)) continue

        for (const { todayEnergy, timeStamp } of entries) {
          if (!timeStampMap.has(timeStamp)) {
            timeStampMap.set(timeStamp, { timeStamp })
          }

          const record = timeStampMap.get(timeStamp)!
          record[meterKey] = todayEnergy
        }
      }

      return Array.from(timeStampMap.values())
    }

    return transformByTimeStamp(data)
  }
  return data
}

/**
 * Given an array of full parameter names, extract only the
 * parameter names (without the unit in parentheses).
 * @param {Array<string>} fullParams
 * @returns {Array<string>}
 */
function extractParamNames(fullParams: Array<string>): Array<string> {
  return fullParams.map((param) => {
    const [, fullName = ''] = param.split('|')
    const nameOnly = fullName.split(' (')[0]
    return nameOnly.trim()
  })
}

/**
 * Strips the unit from a parameter name. If the parameter name contains
 * parentheses, any text within the parentheses is removed, and the result
 * is trimmed to remove any leading or trailing whitespace.
 *
 * @param {string} paramName - The parameter name to strip the unit from.
 * @returns {string} The parameter name with the unit stripped.
 */
function stripUnit(paramName: string): string {
  return paramName.replace(/\s*\([^)]*\)/g, '')
}

/**
 * Given a map of equipment ID to an array of parameter names, this function
 * generates a chart configuration that groups parameters by physical quantity
 * categories and assigns a unique index to each category.
 *
 * The function first collects all unique parameter names and then defines
 * categories for physical quantities like current, power, voltage, etc. If a
 * parameter name matches a category, the category name is used as the axis
 * label. Otherwise, the parameter name is used as the axis label.
 *
 * The function then builds the yAxis config by assigning a unique index to
 * each axis label and the series config by mapping the parameter names to
 * their corresponding axis indices.
 *
 * @param {Object} equipParamMap - The equipment ID to parameter name mapping.
 * @returns {Object} The chart configuration with the yAxis and series config.
 */
function generateChartConfigFromEquipParamMap(
  equipParamMap: EquipParamMap,
): ChartConfig {
  const paramSet = new Set<string>()

  // Collect all unique parameters
  Object.values(equipParamMap).forEach((params) => {
    params.forEach((param) => paramSet.add(param))
  })

  const uniqueParams = Array.from(paramSet)

  // Define physical quantity categories
  const CATEGORY_AXIS_MAP: { [key: string]: string } = {
    current: 'Current (A)',
    power: 'Power (W)',
    voltage: 'Voltage (V)',
    volt: 'Voltage (V)',
    frequency: 'Frequency (Hz)',
    energy: 'Energy Generation (kWh)',
    kwh: 'Energy Generation (kWh)',
  }

  // Normalize function to match category
  const getCategoryAxisName = (param: string): string | null => {
    const lower = param.toLowerCase()
    for (const keyword in CATEGORY_AXIS_MAP) {
      if (lower.includes(keyword)) {
        return CATEGORY_AXIS_MAP[keyword]
      }
    }
    return null
  }

  // Helper to extract base name if no known category is matched
  const extractBaseName = (param: string): string => {
    const match = param.match(/^(.+?)(?:_\d+)?(\s*\(.*\))?$/)
    if (!match) return param
    const [, base, unit] = match
    return (base + (unit || '')).trim()
  }

  // Map: axis label -> set of full param names
  const axisGroups = new Map<string, Array<string>>()

  uniqueParams.forEach((param) => {
    const axisName = getCategoryAxisName(param) || extractBaseName(param)
    if (!axisGroups.has(axisName)) {
      axisGroups.set(axisName, [])
    }
    axisGroups.get(axisName)!.push(param)
  })

  // Build yAxis config and assign index
  const yAxis: Array<YAxisConfigItem> = []
  const yAxisIndexMap = new Map<string, number>()
  let yAxisCounter = 0

  for (const [axisName, params] of axisGroups) {
    yAxis.push({
      name: axisName,
      index: yAxisCounter,
    })
    params.forEach((param) => {
      yAxisIndexMap.set(param, yAxisCounter)
    })
    yAxisCounter++
  }

  // Build series config
  const seriesConfig: Array<SeriesConfigItem> = uniqueParams.map((param) => {
    const nameWithoutUnit = stripUnit(param)
    const key = nameWithoutUnit
      .replace(/[^a-z0-9]+/gi, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')

    return {
      key,
      name: param,
      type: CHART_TYPE.LINE,
      yAxisIndex: yAxisIndexMap.get(param)!,
    }
  })

  return {
    seriesConfig,
    yAxis,
  }
}

/**
 * Generates a chart configuration from input current data.
 *
 * The function processes input current parameters, categorizes them based on
 * predefined axis names or extracts base names, and organizes them into axis
 * groups. It builds yAxis and seriesConfig for the chart configuration.
 *
 * @param {Record<string, any>} data - A record containing input current data.
 * @returns {ChartConfig} - The chart configuration including seriesConfig and
 * yAxis.
 */
function generateChartConfigFromInputCurrents(
  data: Record<string, any>,
): ChartConfig {
  const inputCurrentKeys = Object.keys(data).filter((key) =>
    key.startsWith('InputCurrent_'),
  )

  const CATEGORY_AXIS_MAP: { [key: string]: string } = {
    current: 'Current (A)',
  }

  const getCategoryAxisName = (param: string): string | null => {
    const lower = param.toLowerCase()
    for (const keyword in CATEGORY_AXIS_MAP) {
      if (lower.includes(keyword)) {
        return CATEGORY_AXIS_MAP[keyword]
      }
    }
    return null
  }

  const extractBaseName = (param: string): string => {
    const match = param.match(/^(.+?)(?:_\d+)?(\s*\(.*\))?$/)
    if (!match) return param
    const [, base, unit] = match
    return (base + (unit || '')).trim()
  }

  const axisGroups = new Map<string, Array<string>>()

  inputCurrentKeys.forEach((param) => {
    const axisName = getCategoryAxisName(param) || extractBaseName(param)
    if (!axisGroups.has(axisName)) {
      axisGroups.set(axisName, [])
    }
    axisGroups.get(axisName)!.push(param)
  })

  const yAxis: Array<YAxisConfigItem> = []
  const yAxisIndexMap = new Map<string, number>()
  let yAxisCounter = 0

  for (const [axisName, params] of axisGroups) {
    yAxis.push({
      name: axisName,
      index: yAxisCounter,
    })
    params.forEach((param) => {
      yAxisIndexMap.set(param, yAxisCounter)
    })
    yAxisCounter++
  }

  const seriesConfig: Array<SeriesConfigItem> = inputCurrentKeys.map(
    (param) => {
      const key = param
        .replace(/[^a-z0-9]+/gi, '_')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '')

      return {
        key,
        name: param + ' (A)',
        type: CHART_TYPE.LINE,
        yAxisIndex: yAxisIndexMap.get(param)!,
      }
    },
  )

  return {
    seriesConfig,
    yAxis,
  }
}

export {
  METRIC_TYPE,
  CHART_TYPE,
  RANGE_TYPE,
  METRIC_TYPE_LABELS,
  createPayloadFromState,
  transformData,
  useParameterComparisonMutation,
  extractParamNames,
  generateChartConfigFromEquipParamMap,
  generateChartConfigFromInputCurrents,
  extractUniqueInputCurrentParams,
}

export type {
  Site,
  Equipment,
  Metric,
  AnalyticsPayload,
  Param,
  OutputMaps,
  GroupedCategoryMap,
  EquipmentMaps,
  EquipParamMap,
  ChartConfig,
}
