import { useState  } from 'react';

import { toast } from 'sonner';
import type { HeadCell, Row ,Tab} from '@/types/table';

// import type { Field } from '@/types/form';
import type { JSX } from 'react/jsx-runtime';
import { useQueriesFn ,useQueriesFnWithId,useQueriesFnWithIdd} from '@/utils/common/queryUtils';
import { SiteCutomtable} from '@/components/table/siteCustomtable';

import Loader from '@/utils/common/components/loader';
import { dropdownServices, dropdownQuery } from '@/integrations/Services/dropdownService';

import { useSearch } from '@tanstack/react-router';
import { commonQuery } from '@/integrations/Services/commonService'
//import { ConfirmationModal } from '@/utils/common/components/ConfirmationModal';
import {
 SiteoverviewQuery,
  SiteOverviewService,
  FetchAllInverter,
  FetchAllMeter,
  FetchAllSiteDetails,
  FetchAllString
} from '@/integrations/Services/Siteoverview';
import {FetchSiteList} from '@/integrations/Services/commonService'

export default function SiteConfiguration(): JSX.Element {
const { siteName,siteId } = useSearch({ from: '/user/siteoverview' });
    const [siteIddata, setSiteIddata] = useState<number>(siteId)
const [selectedRole, setSelectedRole] = useState<string>(siteName);
const [tabvalue,setTabvalue]=useState<String>("")
console.log(tabvalue);

  interface Site {
    siteId: number
    siteName: string
  }
   const [Sitedata, setSitedata] = useState<Array<Site>>([])
  const [meters, setMeter] = useState<Array<Row>>([]);
    const [allString, setAllstring] = useState<Array<Row>>([]);
    const [equipmentIds, setEquipmentIds] = useState("");
    console.log(equipmentIds);
    
       const [allequipment, setAllEquipment] = useState<Array<Row>>([]);
        const [inverter, setInverter] = useState<Array<Row>>([]);
    const [siteDetails, setSiteDetails] = useState<Array<Row>>([]);
    console.log(siteDetails);
    

const inverterHeadCells: HeadCell[] = [
  { id: 'displayName', label: 'Equipment Name', defaultView: true, view: true, filterable: true },
  { id: 'performanceRatio', label: 'PR (%)', defaultView: true, view: true, filterable: true },
  { id: 'activePower', label: 'Active Power (kW)', defaultView: true, view: true, filterable: true },
  { id: 'todayEnergy', label: 'Today Energy (kWh)', defaultView: true, view: true, filterable: true },
  { id: 'specificYield', label: 'Specific Yield', defaultView: true, view: true, filterable: true },
  { id: 'peakPower', label: 'Peak Power (kW)', defaultView: true, view: true, filterable: true },
  { id: 'paramStatusName', label: 'Inverter Status', defaultView: true, view: true, filterable: true },
  { id: 'status', label: 'Status', defaultView: true, view: true, filterable: true },
  { id: 'energyLastUpdate', label: 'Last Updated', defaultView: true, view: true, filterable: true },
];

const defaultHeadCells: HeadCell[] = [
  { id: 'displayName', label: 'Equipment Name', defaultView: true, view: true, filterable: true },
  { id: 'activePower', label: 'Active Power (kW)', defaultView: true, view: true, filterable: true },
  { id: 'reactivePower', label: 'Reactive Power (kWh)', defaultView: true, view: true, filterable: true },
  { id: 'powerFactor', label: 'Power Factor', defaultView: true, view: true, filterable: true },
  { id: 'importEnergy', label: 'Import Energy (kWh)', defaultView: true, view: true, filterable: true },
  { id: 'exportEnergy', label: 'Export Energy', defaultView: true, view: true, filterable: true },
  { id: 'peakPower', label: 'Peak Power', defaultView: true, view: true, filterable: true },
  { id: 'lastUpdated', label: 'Last Updated', defaultView: true, view: true, filterable: true },
];
    
  const table=tabvalue==="overview"?inverter:tabvalue==="meter"?meters:allString


const headCells: HeadCell[] = tabvalue === "inverter" 
  ? inverterHeadCells 
  : tabvalue === "meter" 
  ? defaultHeadCells 
  : defaultHeadCells;
console.log(headCells);


  const tabs:Array<Tab>=[
   
  { label: 'Over View', value: 'overview' },
  { label: 'Inverter', value: 'inverter' },
  { label: 'String', value: 'string' },
  { label: 'Meter', value: 'meter' },

  ]
    const User=sessionStorage.getItem("userId")



  const { isLoading, isError } = useQueriesFn([
      {
          queryKey: commonQuery.GET_USER_BASE_SITE,
          api: FetchSiteList,
          setState: setSitedata,
        },
 
 

  ]);
   
  const StateCallQuery = [
    {
      queryKey: SiteoverviewQuery.GET_ALL_SITE_DETAILS,
      api: SiteOverviewService.FetchAllSiteDetails,
      setState: setSiteDetails,
      id: siteIddata,
    },
       {
      queryKey: SiteoverviewQuery.GET_ALL_METER,
      api: SiteOverviewService.FetchAllMeter,
      setState: setMeter,
      id: siteIddata,
    },
       
   
    {
    queryKey: SiteoverviewQuery.GET_ALL_EQUIPMENT,
    api: SiteOverviewService.FetchAllEquipement,
    setState: (data:any) => {
      setAllEquipment(data);
      const ids = data.map(equip => equip.equipmentId);
      setEquipmentIds(ids);
    },
    id: siteIddata,
  },
       {
      queryKey: SiteoverviewQuery.GET_ALL_STRING,
      api: SiteOverviewService.FetchAllString,
      setState: setAllstring,
      id: equipmentIds,
      
    },
   
  ]
  useQueriesFnWithId(StateCallQuery)
const statueinverter = [  {
      queryKey: SiteoverviewQuery.GET_ALL_INVERTER,
      api: SiteOverviewService.FetchAllInverter,
      setState: setInverter,
          args: [siteIddata, siteDetails[0]?.irradiation],

   
    },]
  useQueriesFnWithIdd(statueinverter)
  const handlechangeSite = (value:string) => {
    setSelectedRole(value)
    const SiteId = Sitedata?.find((da) => da?.siteName === value)
console.log(SiteId);

    setSiteIddata(Number(SiteId?.siteId))
  }

  const handletabchange=(value:any)=>{
console.log(value);
setTabvalue(String(value))

  }
    
 
  return (
    <div className="m-2.5">
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load products!')
      ) : (

       <SiteCutomtable
  headcells={headCells}
  rows={table}
  pageName="Site Overview"
  access={{
    hasCreateAccess: true,
    hasUpdateAccess: true,
  }}
  tabsData={tabs}
  onTabChange={handletabchange}
  customSelectOptions={{
    options: Sitedata.map((x) => x.siteName),
    selectedValue: selectedRole,
    onChange: handlechangeSite,
  }}
  labeldata=""
  isdropdown={false}
  tablabel="Site"
  hide={{
    add: false,
    filter: false,
    hidden: false,
    download: false,
  }}
  // onClick={handlesiteNameClick} // Uncomment if needed
  clickableColumn="siteName"
/>

        
      )}
     
    </div>
  );
}
