import { useState, useEffect } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row,Tab } from '@/types/table';
import type { BaseProps } from '@/types/common';
import { CustomTable } from '@/components/table/customTable';
import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import { useQueriesFn,useQueriesFnWithIdd,useQueriesFnWithId } from '@/utils/common/queryUtils';
import { AlarmService,AlarmQuery } from '@/integrations/Services/alarmService';
interface AlarmProps extends BaseProps {}

export default function Alarm(props: AlarmProps) {
     const User=sessionStorage.getItem("userId")

  interface Site {
    siteId: number;
    siteName: string;
  }
 const [Sitedata, setSitedata] = useState<Array<Site>>([]);
  const [selectedSite, setSelectedSite] = useState('');
  const siteId=Sitedata[0]?.siteId
const [siteIddata, setSiteIddata] = useState<number>(siteId)
  const [formFields, setFormFields] = useState<any>({});
  const [isOpen, setIsOpen] = useState(false);



  const headCells: Array<HeadCell> = [
    { id: 'siteName', label: 'Site Name', view: true, filterable: true },
    { id: 'displayName', label: 'Equipment Name', view: true, filterable: true },
    { id: 'errorCode', label: 'Error Code', view: true, filterable: true },
    { id: 'errorMessage', label: 'Error Message', view: true, filterable: true },
    { id: 'lastOccurence', label: 'Event Time', view: true, filterable: true },
    { id: 'eventOccurence', label: 'Occurrence', view: true, filterable: true },
    { id: 'priority', label: 'Priority', view: true, filterable: true },
    { id: 'dcCapacity', label: 'Capacity', view: true, filterable: true },
  ];
    const UserDefine: Array<HeadCell> = [
    { id: 'siteName', label: 'Site Name', view: true, filterable: true },
    { id: 'displayName', label: 'Equipment Name', view: true, filterable: true },
    { id: 'errorMessage', label: 'Error Message', view: true, filterable: true },
    { id: 'createdDate', label: 'Created Date', view: true, filterable: true },
    { id: 'ackFlag', label: 'Acknowledge', view: true, filterable: true },

   
  ];
   const Activealarms: Array<HeadCell> = [
   { id: "siteName", label: "Site Name" , view: true, filterable: true },

   
  ];

  const [tableValue, setTableValue] = useState<Array<Row>>([]);
    const [activedata, setActivealarms] = useState<Array<Row>>([]);
    const [uesrDefined, setUesrDefine] = useState<Array<Row>>([]);
 const [tabvalue,setTabvalue]=useState<String>("history")
 const Row =tabvalue==="activedata"?activedata:tabvalue==="history"?tableValue:uesrDefined
 console.log(Row);
 
 const tablehead =tabvalue==="userdefine"?UserDefine:headCells
 const userId = sessionStorage.getItem('userId')
  useEffect(() => {
    if (Sitedata.length > 0) {
      setSiteIddata(Sitedata[0].siteId);
      setSelectedSite(Sitedata[0].siteName);
    }
  }, [Sitedata]);



     const StateCallQuery = [

       {
      queryKey: AlarmQuery.GET_ALL_SITE_DETAILS,
      api:AlarmService.FetchAllSiteDetails,
        setState:setSitedata,
      id:userId},
    {
      queryKey: AlarmQuery.GET_ALL_SITE_ERROR_LIST,
      api: AlarmService.FetchErrorListBySiteId,
        setState: (data: any) => {
const formattedData = data.map((item: any) => {
  const siteName = Sitedata?.filter((data) => data.siteId === item?.siteId);
  return {
    ...item,
    siteName: siteName[0]?.siteName,
  };
});

  setTableValue(formattedData);
},
      id: siteIddata,
    },  {
      queryKey: AlarmQuery.GET_ACTIVE_ALARMS,
      api: AlarmService.FetchAllActive,
        setState: (data: any) => {
const formattedData = data.map((item: any) => {
  const siteName = Sitedata?.filter((data) => data.siteId === item?.siteId);
  return {
    ...item,
    siteName: siteName[0]?.siteName,
  };
});

  setActivealarms(formattedData);
},
      id: siteIddata,
    },
   
  ]
 const { isLoading, isError } = useQueriesFnWithId(StateCallQuery)
  const statueinverter = [
    {
      queryKey: AlarmQuery.  GET_USEDEFINE_ALERT,
      api: AlarmService.FetchAllUserDefine,
      setState: (data: any) => {
      const formattedData = data.map((item: any) => {
  const siteName = Sitedata?.filter((data) => data.siteId === item?.siteId);
  return {
    ...item,
    siteName: siteName[0]?.siteName,
  };
});
        setUesrDefine(formattedData);
      },
      args: [siteIddata, User],
    },
  ];
  
    useQueriesFnWithIdd(statueinverter)

   
 
  const handleChangeSite = (value: string) => {
    const found = Sitedata.find((site) => site.siteName === value);
    if (found) {
      setSelectedSite(value);
      setSiteIddata(found.siteId);
    }
  };

  // Table row click
  const allFunctions = {
    optionHandler: (option: any, row: any) => {
      if (option === 'View') {
        setFormFields(row);
        setIsOpen(true);
      }
    },
  };

  const fields = [
    { name: 'siteName', label: 'Site Name', type: 'text', readOnly: true },
    { name: 'displayName', label: 'Equipment Name', type: 'text' },
    { name: 'errorCode', label: 'Error Code', type: 'text' },
    { name: 'errorMessage', label: 'Error Message', type: 'text' },
    { name: 'lastOccurence', label: 'Event Time', type: 'text', readOnly: true },
    { name: 'eventOccurence', label: 'Occurrence', type: 'text' },
    { name: 'priority', label: 'Priority', type: 'text' },
    { name: 'dcCapacity', label: 'Capacity', type: 'text' },
  ];
 const tabs:Array<Tab>=[

    { label: 'History', value: 'history' },
    { label: 'UserDefine', value: 'userdefine' },
    { label: 'Active', value: 'activedata' },
    
 
  
    ]
      const handletabchange=(value:any)=>{
console.log(value);
setTabvalue(String(value))

  }
  return (
    <div className="m-2.5">
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load data!')
      ) : (
        <CustomTable
          headcells={tablehead}
          rows={Row}
          pageName="Alarms"
          functions={allFunctions}
          labeldata="site:"
          tablabel="Alarms"
           onTabChange={handletabchange}
         
            tabsData={tabs}
          customSelectOptions={{
            options: Sitedata.map((x) => x.siteName),
            selectedValue: selectedSite,
            onChange: handleChangeSite,
          }}
          access={{ hasCreateAccess: false, hasUpdateAccess: false }}
          hide={{filter: false, hidden: false, download: false }}
        />
      )}

      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <Modal open={isOpen} onClose={() => setIsOpen(false)}>
            <div className="max-h-[90vh] overflow-auto">
              <CustomForm
                initialValues={formFields}
                submitFunction={() => setIsOpen(false)}
                onClose={() => setIsOpen(false)}
                fields={fields}
                label="Alarm Details"
                buttonLabel="Close"
              />
            </div>
          </Modal>
        </div>
      )}
    </div>
  );
}
