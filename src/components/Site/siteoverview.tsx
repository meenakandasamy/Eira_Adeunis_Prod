import React, {useState,useEffect}from "react";
import { StackItems } from "@/components/Stackitem/StackItem";
import BoltIcon from "@mui/icons-material/Bolt";
import { useMutation } from '@tanstack/react-query';
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import EnergySavingsLeafIcon from "@mui/icons-material/EnergySavingsLeaf";
import CloudIcon from "@mui/icons-material/Cloud";
import type {  Equipment,Site,AnalyticsPayload } from '../analytics/AnalyticsConstants';
import { ChartWrapper } from '../chart/ChartWrapper';
import type { DateRange } from 'react-day-picker';
import ReactECharts from "echarts-for-react";
import { useQueriesFn ,useQueriesFnWithId} from '@/utils/common/queryUtils';
import {FetchSiteList} from '@/integrations/Services/commonService'
import { commonQuery } from '@/integrations/Services/commonService'
import { dropdownQuery, dropdownServices } from '@/integrations/Services/dropdownService';
import { ANALYTICS_QUERY, AnalyticsServices } from '@/integrations/Services/analyticsService';
import {  useParameterComparisonMutation ,createPayloadFromState,CHART_TYPE, METRIC_TYPE, RANGE_TYPE,transformData } from '../analytics/AnalyticsConstants';
import { Card, CardContent } from "@/components/ui/card";
 import {
 SiteoverviewQuery,
  SiteOverviewService,

} from '@/integrations/Services/Siteoverview';
export const Siteoverview = ({ details}: { details: any[]}) => {
  
   const [dateRange, setDateRange] = useState<DateRange>({
          from: new Date(),
          to: new Date(),
      })
 

   const [Sitedata, setSitedata] = useState<Array<Site >>([])
 const sitess: Site[] = Sitedata?.map((item) => ({
  siteId: item.siteId,
  siteName: item.siteName,
  energyGenBasedOn: item.energyGenBasedOn||0,
  siteFrequency: item.siteFrequency,
  installationCapacity: item.installationCapacity,
  latitude: item.latitude,
  longitude: item.longitude,
  
  sldImagePath:item.sldImagePath,
  domain:item.domain,
  energyFlag: item.energyFlag
 
}));

   
          const [chartType, setChartType] = useState<CHART_TYPE>(CHART_TYPE.LINE);
    const [rangeType, setRangeType] = useState<RANGE_TYPE>(RANGE_TYPE.DAILY)
 
 const sites = details?.map((item) => ({
  siteId: item.siteId,
  siteName: item.siteName
}));


  const selectedSite = sites?.[0]?.siteId?.toString() || null;

const [activePowerData, setActivePowerData] = useState<any[]>([]);
const [energyPerformanceData, setEnergyPerformanceData] = useState([]);
   const [allequipment, setAllEquipment] = useState<Array<Equipment>>([]);
const {  } = useQueriesFn([
      {
          queryKey: commonQuery.GET_USER_BASE_SITE,
          api: FetchSiteList,
          setState: setSitedata,
        },
 
 

  ]);
  const StateCallQuery = [
    {
        queryKey: SiteoverviewQuery.GET_ALL_EQUIPMENT,
        api: SiteOverviewService.FetchAllEquipement,
        setState:setAllEquipment,
        id: selectedSite,
      },
  ]
    useQueriesFnWithId(StateCallQuery)
  const [selectedEquipments, setSelectedEquipments] = useState<Array<string>>([]);
  const activePowerMutation = useParameterComparisonMutation(ANALYTICS_QUERY.GET_ACTIVE_POWER);
  console.log(activePowerMutation);

const energyPerformanceMutation = useMutation({
  mutationFn: (payload: AnalyticsPayload) => {
    return AnalyticsServices.fetchEnergyPerformance(payload);
  },
  mutationKey: [ANALYTICS_QUERY.GET_ENERGY_PERFORMANCE],
  onError: (error: any) => {
    console.error("Energy performance error", error);
  },
});


useEffect(() => {
  if (!selectedSite || !allequipment?.length) return;

  const selected = allequipment
    .filter((e: Equipment) =>
      ['String Inverter', 'Central Inverter'].includes(e.equipmentCategory)
    )
    .map((e: Equipment) => e.displayName);

  setSelectedEquipments(selected);

  const fetchChart = async () => {
    const selectedMetric = METRIC_TYPE.ACTIVE_POWER;
    const selectedMetrics = METRIC_TYPE.INVERTER_PERFORMANCE;

    const isBarChartWithCustomMetric =
      chartType === CHART_TYPE.BAR &&
      [
        METRIC_TYPE.DAILY_GENERATION,
        METRIC_TYPE.SPECIFIC_YIELD,
        METRIC_TYPE.INVERTER_PERFORMANCE,
        METRIC_TYPE.DG_PV_GRID_MANAGEMENT,
        METRIC_TYPE.DEEMED_GENERATION,
      ].includes(selectedMetrics);

    const payloadActivePower = createPayloadFromState({
      dateRange,
      selectedSite,
        categoryToParamsMap:{},
         selectedParams:[],
      sites: sitess,
      equipmentList: allequipment,
      selectedEquipments: selected,
      selectedMetric,
      rangeType,
    });

    const payloadInverterPerformance = createPayloadFromState({
      dateRange,
      selectedSite,
      categoryToParamsMap:{},
      sites: sitess,
      selectedParams:[],
      equipmentList: allequipment,
      selectedEquipments: selected,
      selectedMetric: selectedMetrics,
      rangeType,
    });

    if (!payloadActivePower || !payloadInverterPerformance) return;

    // ✅ Apply conditional range override
    payloadInverterPerformance.range =  'custom';

    try {
      const [response, energyData] = await Promise.all([
        activePowerMutation.mutateAsync(payloadActivePower),
        energyPerformanceMutation.mutateAsync(payloadInverterPerformance),
      ]);

      const transformedActivePower = transformData({
        data: response,
        metric: selectedMetric,
        equipmentList: allequipment,
      });

      const transformedEnergy = transformData({
        data: energyData,
        metric: selectedMetrics,
        equipmentList: allequipment,
      });

      setActivePowerData(transformedActivePower);
      setEnergyPerformanceData(transformedEnergy);
    } catch (error) {
      console.error('Fetching chart data failed:', error);
    }
  };

  fetchChart();
}, [dateRange, rangeType, allequipment, selectedSite, sitess, chartType]);


  return (
    <div>
    <div className="flex flex-row gap-4 w-full">
      {details?.map((item, index) => (
        <React.Fragment key={index}>
          <StackItems
            data="Capacity"
            title="DC Capacity"
            subtitle="AC Capacity"
            icon={<BoltIcon sx={{ fontSize: 40, color: "#00e673" }} />}
            value={`${item.installationCapacity} kWp`}
            subvalue={`${item.invertersCapacity} kWp`}
            backgroundColor="#ccfffc"
          />
          <StackItems
            data="Gen"
            title="Today Energy"
            subtitle="Active Power"
            icon={<TrendingUpIcon sx={{ fontSize: 40, color: "#474aeb" }} />}
            value={item.sumOfTodayEnergy}
            subvalue={item.sumOfActivePower}
            backgroundColor="#ebeafa"
          />
          <StackItems
            data="Tem"
            title="Module Temp"
            subtitle="Ambient Temp"
            icon={<EnergySavingsLeafIcon sx={{ fontSize: 40, color: "#f98c06" }} />}
            value={item.moduleTemperature}
            subvalue={item.ambientTemperature}
            backgroundColor="#fceacf"
          />
          <StackItems
            data="todayEvents"
            title="Co2"
            subtitle="Trees Planted"
            icon={<CloudIcon sx={{ fontSize: 40, color: "#13b6ec" }} />}
            value={item.co2}
            subvalue={item.treePlant?.toFixed(2)}
            backgroundColor="#ccf0ff"
          />
          <StackItems
            data="Cuf"
            title="CUF"
            subtitle="PR"
            value={item.cuf}
            subvalue={item.performanceRatio}
            color={item.performanceRatio > 100 ? "red" : "black"}
            backgroundColor="#f9f2bf"
          />
            <StackItems
        data="Specific Yiel"
            title="Specific Yield"
            subtitle="Irrediation"
            value={item.specificYield?.toFixed(2)} 
            subvalue={item.performanceRatio}
            color={ "black"}
            backgroundColor="#ceede7"
          />
            {/* <StackItems
                data="Specific Yield"
              value={(item?.specificYield)?.toFixed(1)}
                backgroundColor="#f2e0d9"
              /> */}
          {/* <StackItems
            data="Specific Yield"
            value={Number(item.specificYield).toFixed(2)}
            backgroundColor="#f2e0d9"
          /> */}
        </React.Fragment>
      ))}
    </div>

         <div className='flex-1 p-4'>
       
                              </div>
   
  <div className="flex gap-4 mt-8">
  <div className="flex-1">
    <Card className="h-150">
                                 <ChartWrapper
    chartName={METRIC_TYPE.ACTIVE_POWER}
    data={activePowerData}
  
    
    chartType={chartType}
    rangeType={rangeType}
  />
    </Card>
  </div>
  <div className="flex-1">
  <Card className="h-150"> 
    {/* <ChartWrapper
      chartName={ANALYTICS_QUERY.GET_ENERGY_PERFORMANCE}
      data={energyPerformanceData}
      chartType={CHART_TYPE.BAR}
      rangeType={RANGE_TYPE.CUSTOM}
    /> */}
                                    <ChartWrapper
    chartName={METRIC_TYPE.INVERTER_PERFORMANCE}
    data={energyPerformanceData}
  
    
    chartType={CHART_TYPE.BAR}
    rangeType={rangeType}
  />
  </Card>
</div>

</div>

    </div>
  );
};