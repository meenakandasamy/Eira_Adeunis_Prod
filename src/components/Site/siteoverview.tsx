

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
import { useDarkMode } from '@/hooks/useDarkMode'
import ReactECharts from 'echarts-for-react'
import { toast } from 'sonner'
import Loader from '@/utils/common/components/loader'
import { useQueriesFnWithId } from '@/utils/common/queryUtils'
import { FetchSiteList } from '@/integrations/Services/commonService'
import { commonQuery } from '@/integrations/Services/commonService'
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
import { Card } from '@/components/ui/card'
import {
  SiteoverviewQuery,
  SiteOverviewService,
  FetchAllSensors,
} from '@/integrations/Services/Siteoverview'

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

  const { darkMode } = useDarkMode()
  const [theme, setTheme] = useState(darkMode ? 'dark' : 'default')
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
  const [sensorsData, setSensorsData] = useState<any[]>([])
  console.log(sensorsData,"sensorsData");
  
const ignoredKeys = [
  "displayName",
  "serialNo",
  "ambientTemperature",
  "moduleTemperature",
  "irradiation",
  "irradiance",
  "equipmentId",
  "lastUpdated",
];

const summedData = sensorsData.map(({ ...rest }) => {
  ignoredKeys.forEach((key) => delete rest[key]);
  for (let key in rest) {
    if (rest[key] === null) rest[key] = 0;
  }
  return rest;
});

// Step 2: Sum values across all objects
const filter = summedData.reduce((acc, obj) => {
  for (let key in obj) {
    acc[key] = (acc[key] || 0) + obj[key];
  }
  return acc;
}, {});

const filteredData = Object.keys(filter).length ? [filter] : [];

console.log(filteredData);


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
    {
      queryKey: SiteoverviewQuery.GET_ALL_SENSORS,
      api: FetchAllSensors,
      setState: (data: any) => setSensorsData(data || []),
      id: selectedSite,
    },
  ]

  const { isLoading, isError } = useQueriesFnWithId(StateCallQuery)
  const [selectedEquipments, setSelectedEquipments] = useState<Array<string>>(
    [],
  )

  const activePowerMutation = useParameterComparisonMutation(
    ANALYTICS_QUERY.GET_ACTIVE_POWER,
  )

  const energyPerformanceMutation = useMutation({
    mutationFn: (payload: AnalyticsPayload) => {
      return AnalyticsServices.fetchInverterEfficiency(payload)
    },
    mutationKey: [ANALYTICS_QUERY.GET_ENERGY_PERFORMANCE],
    onError: (error: any) => {
      console.error('Energy performance error', error)
    },
  })

  const SummaryBox = ({ label,datalabel,datavalue ,value }: { label: string;datalabel:string; value: string ,datavalue:string}) => (
    <div className="text-center">
      <div className="text-xs text-gray-500 dark:text-white">{label}</div>
      <div className="text-base font-semibold text-gray-800 dark:text-white mb-7">
        {value}
      </div>
       <div className="text-xs text-gray-500 dark:text-white">{datalabel}</div>
      <div className="text-base font-semibold text-gray-800 dark:text-white">
        {datavalue}
      </div>
    </div>
  )

  useEffect(() => {
    setTheme(darkMode ? 'dark' : 'default')
  }, [darkMode])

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
      const selectedMetrics = METRIC_TYPE.INVERTER_EFFICIENCY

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

  // Excluded and static keys
  const excludedKeys = [
    'ambientTemperature',
    'displayName',
    'equipmentId',
    'irradiance',
    'lastUpdated',
    'serialNo',
  ]
  const staticKeys = [
    'installationCapacity',
    'sumOfTodayEnergy',
    'cuf',
    'irradiation',
    'specificYield',
    'moduleTemperature',
    'invertersCapacity',
    'sumOfActivePower',
    'co2',
    'performanceRatio',
    'ambientTemperature',
    'irradiance',
  ]

  return (
    <div>
      {isLoading ? (
   <div className="flex justify-center items-center h-[80vh]">
        <Loader />
      </div>
      ) : isError ? (
        toast.error('Failed to load data!')
      ) : (
        <div>
  <div className="bg-[#e5e7eb] dark:bg-gray-500 rounded-xl shadow p-4">
  {details?.map((item, index) => {
    const combined = { ...item, ...filteredData?.[index] };

    const isSingle = filteredData?.length === 1; // ✅ condition
console.log(isSingle);

const formatValue = (val, unit) => {
  if (val === 0 || val === "0" || val === null || val === undefined) {
    return "-";
  }
  return `${Number(val).toFixed(2)}${unit ? ` ${unit}` : ""}`;
};

    return (
      <div
        key={index}
        className={`grid grid-cols-1 ${
          isSingle ? "md:grid-cols-8 lg:grid-cols-8" : "md:grid-cols-7 lg:grid-cols-7"
        } gap-4`}
      >
        {/* Fixed fields */}
        <SummaryBox
          label="DC Capacity"
          datalabel="AC Capacity"
          datavalue={combined.invertersCapacity}
          value={`${combined.installationCapacity} kWp`}
        />
        <SummaryBox
          label="Today Energy"
          datalabel="Active Power"
          datavalue={`${combined.sumOfActivePower}`}
          value={`${combined.sumOfTodayEnergy}`}
        />
        <SummaryBox
          label="CUF"
          value={`${combined.cuf}`}
            datalabel="Specific Yield"
          datavalue={`${Number(combined.specificYield).toFixed(2)}`}
      
        />
        <SummaryBox
         
              label="Co2"
          value={`${combined.co2}`}
             datalabel="Trees Planted"
          datavalue={`${(combined.treePlant).toFixed(2)}`}
          // datalabel="Irradiance"
          // datavalue={`${Number(combined.irradiance).toFixed(2)} W/m²`}
        />
       <SummaryBox
  label="Insolation"
  value={formatValue(combined.irradiation, "kWh/m²")}
  datalabel="Irradiation"
  datavalue={formatValue(combined.irradiance, "W/m²")}
/>

<SummaryBox
  label="Module Temp"
  value={formatValue(combined.moduleTemperature, "°C")}
  datalabel="Ambient Temp"
  datavalue={formatValue(combined.ambientTemperature, "°C")}
/>

        {!isSingle &&(
           <SummaryBox
           label="PR"
          value={`${combined.performanceRatio}`}
          datalabel=""
          datavalue={""}
        />)}
         

        {filteredData?.[index] &&
          Object.entries(filteredData[index]).length > 0 &&
          (() => {
            const entries = Object.entries(filteredData[index]);
            const [firstKey, firstValue] = entries[0];
            const [secondKey, secondValue] = entries[1];

            return (
              <SummaryBox
               label={firstKey.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase())}
value={firstValue === 0 ? "-" : `${firstValue}`}
datalabel={secondKey.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase())}
datavalue={secondValue === 0 ? "-" : `${secondValue}`}


              />
            );
          })()}
               {isSingle &&(
         <SummaryBox
           label="PR"
          value={`${combined.performanceRatio}`}
          datalabel=""
          datavalue={""}
        />)}
      </div>
    );
  })}
</div>




          <div className="flex flex-col sm:flex-row gap-4 mt-4">
            <div className="flex-1">
              <Card className="h-150 dark:bg-gray-800 dark:text-white">
                <ChartWrapper
                  chartName={METRIC_TYPE.ACTIVE_POWER}
                   siteName={sites[0]?.siteName }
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
                  chartName={METRIC_TYPE.INVERTER_EFFICIENCY}
                  siteName={sites[0]?.siteName }
                  data={energyPerformanceData}
                  bottomPad={180}
                  theme={theme}
  //                   height={300}
  // width={600}
                    showLegends={false}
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


