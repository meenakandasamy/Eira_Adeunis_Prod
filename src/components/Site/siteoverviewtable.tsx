import { useState, useMemo, useEffect } from 'react'

import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'

// import type { Field } from '@/types/form';
import type { JSX } from 'react/jsx-runtime'
import {useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
  useQueriesFnWithIdd,
} from '@/utils/common/queryUtils'

import { CustomTable } from '@/components/table/customTable'

import Loader from '@/utils/common/components/loader'
import { useQueryClient } from '@tanstack/react-query'
import { formatDateTimeDDMMYYYY,DateTimeformat,formatDate } from "@/utils/Dateformat";
import { useSearch } from '@tanstack/react-router'
import { commonQuery } from '@/integrations/Services/commonService'
import {
  SiteoverviewQuery,
  SiteOverviewService,
} from '@/integrations/Services/Siteoverview'
import { FetchSiteList } from '@/integrations/Services/commonService'
import { id } from 'date-fns/locale'
import { useAnalyticsStore } from '@/store/useAnalyticsStore'
import {
  getSelectedSiteId,
} from '@/utils/siteStorage'
export default function SitOverview(): JSX.Element {
  const queryClient = useQueryClient()
  const Id = sessionStorage.getItem('userId')
  const { siteName, siteId } = useSearch({ from: '/user/siteoverview' })
  const [siteDetails, setSiteDetails] = useState<Array<Row>>([])
  const [Sensorsdata, setSensorsdata] = useState<Array<Row>>([])
  const [Inverterstatus,setInverterstatus] = useState<Array<any>>([])
  const storedSiteId = localStorage.getItem('selectedSiteId');
  const storedSiteName = localStorage.getItem('selectedSiteName');
  const setSelectedSite = useAnalyticsStore(state => state.setSelectedSite);
   const [siteIddata, setSiteIddata] = useState<number | null>(
     getSelectedSiteId(),
   )
  const [selectedRole, setSelectedRole] = useState<string>(storedSiteName || siteName || '')
  const [tabvalue, setTabvalue] = useState<String>('overview')
  const [headCelldata, setHeadCelldata] = useState<HeadCell[]>([])
  const [celldata, setCelldata] = useState<HeadCell[]>([])
  interface Site {
    siteId: number
    siteName: string
  }
  const [Sitedata, setSitedata] = useState<Array<Site>>([])
  const [meters, setMeter] = useState<Array<Row>>([])
  const [allString, setAllstring] = useState<Array<Row>>([])
  const [equipmentIds, setEquipmentIds] = useState('')
  const [allequipment, setAllEquipment] = useState<Array<Row>>([])
  const [inverter, setInverter] = useState<Array<Row>>([])
 const keys = [
  SiteoverviewQuery.GET_ALL_METER,
  SiteoverviewQuery.GET_ALL_SENSORS,
  SiteoverviewQuery.GET_ALL_SITE_DETAILS,
  commonQuery.GET_USER_BASE_SITE,
  SiteoverviewQuery.GET_ALL_EQUIPMENT,
  SiteoverviewQuery.GET_ALL_STRING,
  SiteoverviewQuery.GET_ALL_INVERTER,
];
  const postMutation = useMutationFn(
    SiteOverviewService.postAllInverterstatus,
    SiteoverviewQuery.GET_INVERTER_STATUS,
  )
useEffect(() => {
  const interval = setInterval(() => {
    keys.forEach(key =>
      queryClient.invalidateQueries({ queryKey: [key] })
    );
  }, 300000);

  return () => clearInterval(interval);
}, [queryClient]);
    useEffect(() => {
      if (Sitedata.length > 0 && !siteIddata) {
        setSiteIddata(Sitedata[0].siteId)
        setSelectedRole(Sitedata[0].siteName)
      }
    }, [Sitedata, siteIddata])
const latestEndTimeByEquipment = Object.values(
  Inverterstatus.reduce((acc, item) => {
    const existing = acc[item.equipmentId];

    if (
      !existing ||
      new Date(item.endTime) > new Date(existing.endTime)
    ) {
      acc[item.equipmentId] = item;
    }

    return acc;
  }, {})
);

// Result: equipmentId + latest formattedEndTime
const result = latestEndTimeByEquipment.map(item => ({
  ...item,
}));
const statusMap = new Map(
  result.map(item => [
    item.equipmentId,
    {
      statusName: item.statusName,
      formattedEndTime: item.formattedEndTime,
       siteStatus:"warning",
    },
  ])
);
const updatedInverter = inverter.map(inv => {
  const statusInfo = statusMap.get(inv.equipmentId);
  console.log(inv);

  return {
    ...inv,
    tooltipvalue:
      inv.siteStatus === "Active" ||
      inv.siteStatus === "Offline" ||
      !statusInfo
        ? ''
        : `${statusInfo.statusName} ${statusInfo.formattedEndTime}`,
  };
});


console.log(updatedInverter);


  const inverterHeadCells: HeadCell[] = [
    {
      id: 'displayName',
      label: 'Equipment Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'performanceRatio',
      label: 'PR (%)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'activePower',
      label: 'Active Power (kW)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'todayEnergy',
      label: 'Today Energy (kWh)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'specificYield',
      label: 'Specific Yield',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'peakPower',
      label: 'Peak Power (kW)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'statussiteName',
      label: 'Status',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'energyLastUpdate',
      label: 'Last Updated',
      defaultView: true,
      view: true,
      filterable: true,
    },
  ]

  const defaultHeadCells: HeadCell[] = [
    {
      id: 'displayName',
      label: 'Equipment Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'activePower',
      label: 'Active Power (kW)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'reactivePower',
      label: 'Reactive Power (kWh)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'powerFactor',
      label: 'Power Factor',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'importEnergy',
      label: 'Import Energy (kWh)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'exportEnergy',
      label: 'Export Energy (kWh)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'peakPower',
      label: 'Peak Power (kW)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'lastUpdated',
      label: 'Last Updated',
      defaultView: true,
      view: true,
      filterable: true,
    },
  ]
  const sensorsHeadCell: HeadCell[] = [
    {
      id: 'displayName',
      label: 'Sensor Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'irradiation',
      label: 'Irradiation (W/m2)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'windDirection',
      label: 'Wind Direction(°)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'windSpeed',
      label: 'Wind Speed(m/s)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'ambientTemperature',
      label: 'Ambient Temperature (°C)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'moduleTemperature',
      label: 'Module Temperature (°C)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'lastUpdated',
      label: 'Last Update',
      defaultView: true,
      view: true,
      filterable: true,
    },
  ]
  useEffect(() => {
    setHeadCelldata(inverterHeadCells)

    setCelldata(defaultHeadCells)
  }, [tabvalue])
  useEffect(() => {
    if (siteName && siteId) {
      setSelectedRole(siteName)
      setSiteIddata(siteId)
    }
  }, [siteName, siteId])
  const table =
    tabvalue === 'inverter'
      ? inverterHeadCells
      : tabvalue === 'sensors'
        ? sensorsHeadCell
        : defaultHeadCells

  const tabledata =
    tabvalue === 'inverter'
      ? updatedInverter
      : tabvalue === 'stringdata'
        ? allString
        : tabvalue === 'sensors'
          ? Sensorsdata
          : meters

  const tabs: Array<Tab> = [
    { label: 'Overview', value: 'overview' },
    { label: 'Inverters', value: 'inverter' },
    { label: 'Strings', value: 'stringdata' },
    { label: 'Meters', value: 'meter' },
    { label: 'Sensors', value: 'sensors' },
  ]

  const StateCallQuery = [
    {
      queryKey:commonQuery.GET_USER_BASE_SITE,
      api: FetchSiteList,
      setState: (data: any) => {
        setSitedata(data)
        if (data && data.length > 0 && !selectedRole) {
          const defaultSite = data[0]
          setSelectedRole(defaultSite.siteName)
          setSiteIddata(defaultSite.siteId)
        }
      },
      id: Id,
    },
    {
      queryKey: SiteoverviewQuery.GET_ALL_SITE_DETAILS,
      api: SiteOverviewService.FetchAllSiteDetails,
      setState: setSiteDetails,
      id: siteIddata,
    },
    {
      queryKey: SiteoverviewQuery.GET_ALL_SENSORS,
      api: SiteOverviewService.FetchAllSensors,
      setState: (data: any) => {
        const formattedData = data.map((item: any) => ({
          ...item,
          ambientTemperature: item.ambientTemperature === 0 || item.ambientTemperature == null 
            ? '-' 
            : item.ambientTemperature?.toFixed(2),
          moduleTemperature: item.moduleTemperature === 0 || item.moduleTemperature == null 
            ? '-' 
            : item.moduleTemperature?.toFixed(2),
          irradiation: item.irradiation === 0 || item.irradiation == null 
            ? '-' 
            : item.irradiation?.toFixed(2),
          windSpeed: item.windSpeed === 0 || item.windSpeed == null 
            ? '-' 
            : item.windSpeed,
          windDirection: item.windDirection === 0 || item.windDirection == null 
            ? '-' 
            : item.windDirection,
          lastUpdated: formatDateTimeDDMMYYYY(item.lastUpdated),
        }))
        setSensorsdata(formattedData)
      },

      id: siteIddata,
    },
    {
      queryKey: SiteoverviewQuery.GET_ALL_METER,
      api: SiteOverviewService.FetchAllMeter,
      setState: (data: any) => {
        const formattedData = data.map((item: any) => ({
          ...item,
          activePower: item.activePower
            ? (item.activePower / 1000).toFixed(2)
            : null,
          reactivePower: item.reactivePower?.toFixed(2),
          powerFactor: item.powerFactor?.toFixed(2),
          lastUpdated: formatDateTimeDDMMYYYY(item.lastUpdated),
        }))
        setMeter(formattedData)
      },

      id: siteIddata,
    },

    {
      queryKey: SiteoverviewQuery.GET_ALL_EQUIPMENT,
      api: SiteOverviewService.FetchAllEquipement,
      setState: (data: any) => {
        setAllEquipment(data)
        const ids = data
          .filter((equip: any) => equip.equipmentCategory === 'String Inverter')
          .map((equip: any) => equip.equipmentId)

        setEquipmentIds(ids)
        const today = new Date().toISOString().split('T')[0];

  const payload = {
    equipmentIds: ids, // "71,72"
    fromDate: today,
    toDate: today,
  };

  postMutation.mutate({
    status: payload,
  } ,   {
          onSuccess: (response) => {
            setInverterstatus(response);
          },
        },);
      },
      id: siteIddata,
    },
    {
      queryKey: SiteoverviewQuery.GET_ALL_STRING,
      api: SiteOverviewService.FetchAllString,
      setState: (data: any) => {
        const enrichedData = data.map((item: any) => {
          const matchingEquip = allequipment.find(
            (equip) => equip.equipmentId === item.equipmentId,
          )
          return {
            ...item,
            displayName: matchingEquip?.displayName || '',
          }
        })

        setAllstring(enrichedData)
      },
      id: equipmentIds,
    },
  ]

  const { isLoading, isError } = useQueriesFnWithId(StateCallQuery)
  const statueinverter = [
    {
      queryKey: SiteoverviewQuery.GET_ALL_INVERTER,
      api: SiteOverviewService.FetchAllInverter,
      setState: (data: any) => {
        const formattedData = data.map((item: any) => ({
          ...item,
          activePower: item.activePower
            ? (item.activePower / 1000).toFixed(2)
            : '0:00',
          irradiation: item.irradiation?.toFixed(2),
          todayEnergy: item.todayEnergy?.toFixed(2),
          performanceRatio: item.performanceRatio?.replace('%', '').trim(),
           energyLastUpdate:
          item.energyLastUpdate &&
          !isNaN(new Date(item.energyLastUpdate).getTime())
            ? item.energyLastUpdate.slice(0, 16).replace("T", " ")
            : "-",
          statussiteName: item.derivedStatusName,
          siteStatus: item.derivedStatusName,
        }))
        setInverter(formattedData)
      },
      args: [siteIddata, siteDetails[0]?.irradiation],
    },
  ]

  useQueriesFnWithIdd( statueinverter)



  const handlechangeSite = (value: string) => {   
    setSelectedRole(value)
    const SiteId = Sitedata?.find((da) => da?.siteName === value)
    const siteIdValue = Number(SiteId?.siteId)
    setSiteIddata(siteIdValue)
    setSelectedSite(siteIdValue.toString())

  }

  const handletabchange = (value: any) => {
    console.log(value)
    setTabvalue(String(value))
  }

  return (
    <div className="m-2.5">
      {isLoading ? (
       <div className="flex justify-center items-center h-[80vh]">
        <Loader />
      </div>
      ) : isError ? (
        toast.error('Failed to load products!')
      ) : Sitedata.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500">No sites available</p>
        </div>
      ) : (
        <div>
          <CustomTable
            headcells={table}
            rows={tabledata}
            details={siteDetails}
            pageName="Site Summary"
            access={{
              hasCreateAccess: true,
              hasUpdateAccess: true,
            }}
            istooltip={tabvalue==='inverter'?true:false}
            tabsData={tabs}
            onTabChange={handletabchange}
            customSelectOptions={{
              options: Sitedata.map((x) => x.siteName),
              selectedValue: selectedRole,
              onChange: handlechangeSite,
            }}
            labeldata="Site:"
            isdropdown={false}
            tablabel="Site"
            hide={{
              add: false,
              filter: false,
              hidden: false,
              download: false,
              uploadDownload: true,
            }}
            //onClick={handlesiteNameClick} // Uncomment if needed
            clickableColumn="siteName"
          />
        </div>
      )}
    </div>
  )
}
