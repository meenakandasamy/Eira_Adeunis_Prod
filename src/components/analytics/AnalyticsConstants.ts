import { format } from 'date-fns'
import type { DateRange } from 'react-day-picker'
import { transformDataForSpecificYield } from '@/utils/common/analyticsHelper'

enum METRIC_TYPE {
  DAILY_GENERATION = 'daily_generation',
  SPECIFIC_YIELD = 'specific_yield',
  SPECIFIC_YIELD_HEATMAP = 'specific_yield_heatmap',
  SPECIFIC_YIELD_VS_IRRADIATION = 'specific_yield_vs_irradiation',
  ENERGY_PERFORMANCE = 'energy_performance',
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
}

enum CHART_TYPE {
  BAR = 'bar',
  LINE = 'line',
}

enum RANGE_TYPE {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
  CUSTOM = 'custom',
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
  rangeType,
}: {
  selectedSite: string | null
  sites: Array<Site>
  equipmentList: Array<Equipment>
  selectedEquipments: Array<string>
  dateRange: DateRange
  selectedMetric: string | null
  rangeType: RANGE_TYPE
}): AnalyticsPayload | null => {
  try {
    if (!selectedSite || !selectedMetric || !dateRange.from || !dateRange.to) {
      console.warn(
        'Invalid input: missing selectedSite, selectedMetric, or dateRange',
      )
      return null
    }

    const selectedSiteData = sites.find(
      (site) => site.siteId === Number(selectedSite),
    )

    if (!selectedSiteData) {
      console.warn('No site data found for selected site:', selectedSite)
      return null
    }

    const rangeMap: Record<
      RANGE_TYPE,
      'daily' | 'custom' | 'yearly' | 'yearlyCum'
    > = {
      daily: 'daily',
      weekly: 'custom',
      monthly: 'yearly',
      yearly: 'yearlyCum',
      custom: 'custom',
    }

    // Determine equipment IDs
    let selectedEquipmentIds: Array<number> = []

    if (selectedMetric === METRIC_TYPE.DAILY_GENERATION) {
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
    } else if (selectedMetric === METRIC_TYPE.ENERGY_PERFORMANCE) {
      selectedEquipmentIds = equipmentList
        .filter((equipment) =>
          selectedEquipments.includes(equipment.displayName),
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
        selectedMetric === 'active_power' ? ['ActivePower'] : [selectedMetric],
      range: rangeMap[rangeType],
      timeperiod: rangeType,
      energyFlag: selectedSiteData.energyFlag || 0,
      intervalMins: selectedSiteData.siteFrequency ?? 5,
      GraphType: selectedMetric,
    }

    // Add equipmentIdAndCapacity if required by metric type
    const requiresEquipmentCapacity =
      selectedMetric === METRIC_TYPE.SPECIFIC_YIELD ||
      selectedMetric === METRIC_TYPE.SPECIFIC_YIELD_HEATMAP ||
      selectedMetric === METRIC_TYPE.PERFORMANCE_RATIO ||
      selectedMetric === METRIC_TYPE.SPECIFIC_YIELD_VS_IRRADIATION

    if (requiresEquipmentCapacity) {
      const equipmentIdAndCapacity =
        transformDataForSpecificYield(equipmentList)
      payload.equipmentIdAndCapacity = equipmentIdAndCapacity

      const additionalIds = equipmentIdAndCapacity.map(
        (item) => item.equipmentId,
      )
      payload.equipmentIds.push(...additionalIds)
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
  if (metric === METRIC_TYPE.SPECIFIC_YIELD) {
    return data.map((item: any) => ({
      ...item,
      equipmentName: equipmentList.find(
        (equipment) => equipment.equipmentId === item.equipmentId,
      )?.displayName,
    }))
  } else if (metric === METRIC_TYPE.ENERGY_PERFORMANCE) {
    return data.map((item: any) => ({
      ...item,
      equipmentName: equipmentList.find(
        (equipment) => equipment.equipmentId === item.equipmentId,
      )?.displayName,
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

export {
  METRIC_TYPE,
  CHART_TYPE,
  RANGE_TYPE,
  createPayloadFromState,
  transformData,
}

export type { Site, Equipment, Metric, AnalyticsPayload }
