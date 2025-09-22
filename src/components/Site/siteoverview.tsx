import React, { useState, useEffect } from 'react'
import { StackItems } from '@/components/Stackitem/StackItem'
import BoltIcon from '@mui/icons-material/Bolt'
import { useMutation } from '@tanstack/react-query'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import EnergySavingsLeafIcon from '@mui/icons-material/EnergySavingsLeaf'
import CloudIcon from '@mui/icons-material/Cloud'
import type {
  Equipment,
  Site,
  AnalyticsPayload,
} from '../analytics/AnalyticsConstants'
import { ChartWrapper } from '../chart/ChartWrapper'
import type { DateRange } from 'react-day-picker'
import { useDarkMode } from '@/hooks/useDarkMode';
import ReactECharts from 'echarts-for-react'
import { toast } from 'sonner'
import Loader from '@/utils/common/components/loader'
import { useQueriesFn, useQueriesFnWithId } from '@/utils/common/queryUtils'
import { FetchSiteList } from '@/integrations/Services/commonService'
import { commonQuery } from '@/integrations/Services/commonService'
import {
  dropdownQuery,
  dropdownServices,
} from '@/integrations/Services/dropdownService'
import {
  ANALYTICS_QUERY,
  AnalyticsServices,
} from '@/integrations/Services/analyticsService'
import {
  useParameterComparisonMutation,
  createPayloadFromState,
  CHART_TYPE,
  METRIC_TYPE,
  RANGE_TYPE,
  transformData,
} from '../analytics/AnalyticsConstants'
import { Card, CardContent } from '@/components/ui/card'
import {
  SiteoverviewQuery,
  SiteOverviewService,
} from '@/integrations/Services/Siteoverview'
import { FetchAllSensors } from '@/integrations/Services/Siteoverview'
export const Siteoverview = ({ details }: { details: any[] }) => {
  const Id = sessionStorage.getItem('userId')
  const [dateRange, setDateRange] = useState<DateRange>({
    from: new Date(),
    to: new Date(),
  })

  const [Sitedata, setSitedata] = useState<Array<Site>>([])
  const sitess: Site[] = Sitedata?.map((item) => ({
    siteId: item.siteId,
    siteName: item.siteName,
    energyGenBasedOn: item.energyGenBasedOn || 0,
    siteFrequency: item.siteFrequency,
    installationCapacity: item.installationCapacity,
    latitude: item.latitude,
    longitude: item.longitude,

    sldImagePath: item.sldImagePath,
    domain: item.domain,
    energyFlag: item.energyFlag,
  }))
   const { darkMode } = useDarkMode();
    const [theme, setTheme] = useState(darkMode ? 'dark' : 'default');
  const [chartType, setChartType] = useState<CHART_TYPE>(CHART_TYPE.LINE)
  const [rangeType, setRangeType] = useState<RANGE_TYPE>(RANGE_TYPE.DAILY)

  const sites = details?.map((item) => ({
    siteId: item.siteId,
    siteName: item.siteName,
  }))

  const selectedSite = sites?.[0]?.siteId?.toString() || null

  const [activePowerData, setActivePowerData] = useState<any[]>([])
  const [energyPerformanceData, setEnergyPerformanceData] = useState([])
  const [allequipment, setAllEquipment] = useState<Array<Equipment>>([])

  const StateCallQuery = [
    {
      queryKey: commonQuery.GET_USER_BASE_SITE,
      api: FetchSiteList,
      setState: setSitedata,
      id: Id,
    },
    {
      queryKey: SiteoverviewQuery.GET_ALL_EQUIPMENT,
      api: SiteOverviewService.FetchAllEquipement,
      setState: setAllEquipment,
      id: selectedSite,
    },
    //  {
    //       queryKey: [SiteoverviewQuery.GET_ALL_SENSORS, refreshKey],
    //       api: SiteOverviewService.FetchAllSensors,
    //       setState: (data: any) => {
    //         const formattedData = data.map((item: any) => ({
    //           ...item,
    //           ambientTemperature: item.ambientTemperature?.toFixed(2),
    //           moduleTemperature: item.moduleTemperature?.toFixed(2),
    //           irradiation: item.irradiation?.toFixed(2),
    //           lastUpdated: formatDateTimeDDMMYYYY(item.lastUpdated),
    //         }))
    //         setSensorsdata(formattedData)
    //       },
    
    //       id: siteIddata,
    //     },
  ]
  const { isLoading, isError } = useQueriesFnWithId(StateCallQuery)
  const [selectedEquipments, setSelectedEquipments] = useState<Array<string>>(
    [],
  )
  const activePowerMutation = useParameterComparisonMutation(
    ANALYTICS_QUERY.GET_ACTIVE_POWER,
  )
  console.log(activePowerMutation)

  const energyPerformanceMutation = useMutation({
    mutationFn: (payload: AnalyticsPayload) => {
      return AnalyticsServices.fetchEnergyPerformance(payload)
    },
    mutationKey: [ANALYTICS_QUERY.GET_ENERGY_PERFORMANCE],
    onError: (error: any) => {
      console.error('Energy performance error', error)
    },
  })

  const SummaryBox = ({ label, value }: { label: string; value: string }) => (
    <div className="text-center">
      <div className="text-xs text-gray-500 dark:text-white">{label}</div>
      <div className="text-base font-semibold text-gray-800 dark:text-white">
        {value}
      </div>
    </div>
  )
    useEffect(() => {
        console.log("Theme is", darkMode ? 'dark' : 'light', "at", new Date().toISOString());

        setTheme(darkMode ? 'dark' : 'default');
    }, [darkMode]);

  useEffect(() => {
    if (!selectedSite || !allequipment?.length) return

    const selected = allequipment
      .filter((e: Equipment) =>
        ['String Inverter', 'Central Inverter'].includes(e.equipmentCategory),
      )
      .map((e: Equipment) => e.displayName)

    setSelectedEquipments(selected)

    const fetchChart = async () => {
      const selectedMetric = METRIC_TYPE.ACTIVE_POWER
      const selectedMetrics = METRIC_TYPE.INVERTER_PERFORMANCE

      const isBarChartWithCustomMetric =
        chartType === CHART_TYPE.BAR &&
        [
          METRIC_TYPE.DAILY_GENERATION,
          METRIC_TYPE.SPECIFIC_YIELD,
          METRIC_TYPE.INVERTER_PERFORMANCE,
          METRIC_TYPE.DG_PV_GRID_MANAGEMENT,
          METRIC_TYPE.DEEMED_GENERATION,
        ].includes(selectedMetrics)

      const payloadActivePower = createPayloadFromState({
        dateRange,
        selectedSite,
        categoryToParamsMap: {},
        selectedParams: [],
        sites: sitess,
        equipmentList: allequipment,
        selectedEquipments: selected,
        selectedMetric,
        rangeType,
      })

      const payloadInverterPerformance = createPayloadFromState({
        dateRange,
        selectedSite,
        categoryToParamsMap: {},
        sites: sitess,
        selectedParams: [],
        equipmentList: allequipment,
        selectedEquipments: selected,
        selectedMetric: selectedMetrics,
        rangeType,
      })

      if (!payloadActivePower || !payloadInverterPerformance) return

      // ✅ Apply conditional range override
      payloadInverterPerformance.range = 'custom'

      try {
        const [response, energyData] = await Promise.all([
          activePowerMutation.mutateAsync(payloadActivePower),
          energyPerformanceMutation.mutateAsync(payloadInverterPerformance),
        ])

        const transformedActivePower = transformData({
          data: response,
          metric: selectedMetric,
          equipmentList: allequipment,
        })

        const transformedEnergy = transformData({
          data: energyData,
          metric: selectedMetrics,
          equipmentList: allequipment,
        })

        setActivePowerData(transformedActivePower)
        setEnergyPerformanceData(transformedEnergy)
      } catch (error) {
        console.error('Fetching chart data failed:', error)
      }
    }

    fetchChart()
  }, [dateRange, rangeType, allequipment, selectedSite, sitess, chartType])

  return (
    <div>
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load data!')
      ) : (
        <div>
          <div className="bg-gray-200	dark:bg-gray-500 rounded-xl shadow p-4">
            {details?.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
              >
                <SummaryBox
                  label="DC Capacity"
                  value={`${item.installationCapacity} kWp`}
                />
                <SummaryBox
                  label="Today Energy"
                  value={`${item.sumOfTodayEnergy} `}
                />
                              <SummaryBox label="CUF" value={`${item.cuf} `} />
               
  <SummaryBox
                  label="Insolation"
                  value={`${Number(item.irradiation).toFixed(2)} kWh/m²`}
                />
                <SummaryBox
                  label="Specific Yield"
                  value={`${Number(item.specificYield).toFixed(2)} `}
                />
                  <SummaryBox
                  label="Module Temp"
                  value={`${item.moduleTemperature} °C`}
                />
                <SummaryBox
                  label="AC Capacity"
                  value={`${item.invertersCapacity} `}
                />
                <SummaryBox
                  label="Active Power"
                  value={`${item.sumOfActivePower} `}
                />
                <SummaryBox label="Co2" value={`${item.co2} `} />
              
                <SummaryBox
                  label="Irradiance"
                  value={`${Number(item.irradiance).toFixed(2)} W/m²`}
                />
                <SummaryBox label="PR" value={`${item.performanceRatio}`} />
                 <SummaryBox
                  label="Ambient Temp"
                  value={`${item.ambientTemperature} °C`}
                />
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-4">
            <div className="flex-1">
              <Card className="h-150 dark:bg-gray-800 dark:text-white">
                <ChartWrapper
                  chartName={METRIC_TYPE.ACTIVE_POWER}
                  data={activePowerData}
                  
                  chartType={chartType}
                  rangeType={rangeType}
                   theme={theme}
                  bottomPad={180}
                />
              </Card>
            </div>
            <div className="flex-1">
              <Card className="h-150 dark:bg-gray-800 dark:text-white">
                <ChartWrapper
                  chartName={METRIC_TYPE.INVERTER_PERFORMANCE}
                  data={energyPerformanceData}
                  bottomPad={180}
                   theme={theme}
                  chartType={CHART_TYPE.BAR}
                  rangeType={rangeType}
                />
              </Card>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
