import { format } from 'date-fns'
import type { RangeType } from '../common/DateRangerController'
import type { AnalyticsPayload, Site } from './Analytics'
import type { Equipment } from './MetricsTabs'
import type { DateRange } from 'react-day-picker'
import { transformDataForSpecificYield } from '@/utils/common/analyticsHelper'

export enum MetricType {
  DailyGeneration = 'daily_generation',
  SpecificYield = 'specific_yield',
  SpecificYieldHeatmap = 'specific_yield_heatmap',
  SpecificYieldVsIrradiation = 'specific_yield_vs_irradiation',
  EnergyPerformance = 'energy_performance',
  ActualVsExpected = 'ActualVsExcepted',
  CO2Avoidance = 'co2_avoidance',
  DGPVGridManagement = 'dgpv',
  FuelConsumption = 'fuel_consumption',
  CapacityUtilizationFactor = 'capacity_utilization_factor',
  DeemedGeneration = 'deemed_generation',
  SetPoint = 'setpoint',
  StringCurrent = 'string_current',
  StringCurrentHeatmap = 'string_current_heatmap',
  StringCurrentAverage = 'string_current_average',
  ActivePower = 'active_power',
  PerformanceRatio = 'performance_ratio',
  ExpectedDeviation = 'expected_deviation',
  RevenueGeneration = 'revenue_generation',
  ExportTotalEnergy = 'export_total_power',
  DailyGenerationTEB = 'daily_generation_teb',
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
export const createPayloadFromState = ({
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
  rangeType: RangeType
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
      RangeType,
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

    if (selectedMetric === MetricType.DailyGeneration) {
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
        selectedMetric === 'active_power' ? ['ActivePower'] : [selectedMetric],
      range: rangeMap[rangeType],
      timeperiod: rangeType,
      energyFlag: selectedSiteData.energyFlag || 0,
      intervalMins: selectedSiteData.siteFrequency ?? 5,
      GraphType: selectedMetric,
    }

    // Add equipmentIdAndCapacity if required by metric type
    const requiresEquipmentCapacity =
      selectedMetric === MetricType.SpecificYield ||
      selectedMetric === MetricType.SpecificYieldHeatmap ||
      selectedMetric === MetricType.PerformanceRatio ||
      selectedMetric === MetricType.SpecificYieldVsIrradiation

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
export const transformData = ({
  data,
  metric,
  equipmentList,
}: {
  data: any
  metric: string
  equipmentList: Array<Equipment>
}) => {
  if (metric === MetricType.SpecificYield) {
    return data.map((item: any) => ({
      ...item,
      equipmentName: equipmentList.find(
        (equipment) => equipment.equipmentId === item.equipmentId,
      )?.displayName,
    }))
  }

  return data
}
