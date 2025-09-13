import { useState, useEffect } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row, Tab } from '@/types/table';
import type { BaseProps } from '@/types/common';
import { CustomTable } from '@/components/table/customTable';
import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import { useMutationFn, useQueriesFnWithIdd, useQueriesFnWithId } from '@/utils/common/queryUtils';
import { AlarmService, AlarmQuery,UpdateAcknowledge } from '@/integrations/Services/alarmService';
import { saveSelectedSite, getSelectedSiteName, getSelectedSiteId } from '@/utils/siteStorage';

interface AlarmProps extends BaseProps {}

interface Site {
  siteId: number;
  siteName: string;
}

export default function Alarm() {
  const userId = sessionStorage.getItem('userId') || '';
  const [siteData, setSiteData] = useState<Site[]>([]);
  const [selectedSite, setSelectedSite] = useState(getSelectedSiteName());
  const [siteIdData, setSiteIdData] = useState<number | null>(getSelectedSiteId());

  const [formFields, setFormFields] = useState<any>({});
  const [isOpen, setIsOpen] = useState(false);

  const headCells: HeadCell[] = [
    { id: 'siteName', label: 'Site Name', view: true, filterable: true },
    { id: 'displayName', label: 'Equipment Name', view: true, filterable: true },
    { id: 'errorCode', label: 'Error Code', view: true, filterable: true },
    { id: 'errorMessage', label: 'Error Message', view: true, filterable: true },
    { id: 'lastOccurence', label: 'Event Time', view: true, filterable: true },
    { id: 'eventOccurence', label: 'Occurrence', view: true, filterable: true },
    { id: 'priority', label: 'Priority', view: true, filterable: true },
    { id: 'ackFlag', label: 'Acknowledge', view: true, filterable: true },
  ];
    const history: HeadCell[] = [
    { id: 'siteName', label: 'Site Name', view: true, filterable: true },
    { id: 'displayName', label: 'Equipment Name', view: true, filterable: true },
    { id: 'errorCode', label: 'Error Code', view: true, filterable: true },
    { id: 'errorMessage', label: 'Error Message', view: true, filterable: true },
    { id: 'lastOccurence', label: 'Event Time', view: true, filterable: true },
    { id: 'eventOccurence', label: 'Occurrence', view: true, filterable: true },
    { id: 'priority', label: 'Priority', view: true, filterable: true },

    //{ id: 'ackFlag', label: 'Acknowledge', view: true, filterable: true },
  ]

  const userDefinedHeadCells: HeadCell[] = [
    { id: 'siteName', label: 'Site Name', view: true, filterable: true },
    { id: 'displayName', label: 'Equipment Name', view: true, filterable: true },
    { id: 'errorMessage', label: 'Error Message', view: true, filterable: true },
    { id: 'createdDate', label: 'Created Date', view: true, filterable: true },
  ];

  const [tableValue, setTableValue] = useState<Row[]>([]);
  const [activeData, setActiveAlarms] = useState<Row[]>([]);
  const [userDefined, setUserDefined] = useState<Row[]>([]);
  const [tabValue, setTabValue] = useState<string>('history');

  // Choose rows and headCells based on current tab
  const rows = tabValue === 'activedata' ? activeData : tabValue === 'history' ? tableValue : userDefined;
  const tableHead = tabValue === 'userdefine' ? userDefinedHeadCells :tabValue === 'history'? history:headCells;

  // When siteData changes, set default selected site and siteIdData if not already set from localStorage
  useEffect(() => {
    if (siteData.length > 0 && (!selectedSite || !siteIdData)) {
      setSiteIdData(siteData[0].siteId);
      setSelectedSite(siteData[0].siteName);
      // Save the default site to localStorage
      saveSelectedSite(siteData[0].siteName, siteData[0].siteId);
    }
  }, [siteData, selectedSite, siteIdData]);

  const stateCallQuery = [
    {
      queryKey: AlarmQuery.GET_ALL_SITE_DETAILS,
      api: AlarmService.FetchAllSiteDetails,
      setState: setSiteData,
      id: userId,
    },
    {
      queryKey: AlarmQuery.GET_ALL_SITE_ERROR_LIST,
      api: AlarmService.FetchErrorListBySiteId,
      setState: (data: any) => {
        const formattedData = data.map((item: any) => {
          const site = siteData.find((s) => s.siteId === item.siteId);
          return {
            ...item,
            siteName: site?.siteName || '',
               priority:item.priority===1?"Low":item.priority===2?"Medium":'Low'
          };
        });
        setTableValue(formattedData);
      },
      id: siteIdData,
    },
    {
      queryKey: AlarmQuery.GET_ACTIVE_ALARMS,
      api: AlarmService.FetchAllActive,
      setState: (data: any) => {
        const formattedData = data.map((item: any) => {

          const site = siteData.find((s) => s.siteId === item.siteId);
          return {
            ...item,
           
            
            siteName: site?.siteName || '',
            priority:item.priority===1?"Low":item.priority===2?"Medium":'Low'
          };
        });
        setActiveAlarms(formattedData);
      },
      id: siteIdData,
    },
  ];

  const { isLoading, isError } = useQueriesFnWithId(stateCallQuery);

  const userDefinedQuery = [
    {
      queryKey: AlarmQuery.GET_USEDEFINE_ALERT,
      api: AlarmService.FetchAllUserDefine,
      setState: (data: any) => {
        const formattedData = data.map((item: any) => {
          const site = siteData.find((s) => s.siteId === item.siteId);
          return {
            ...item,
            siteName: site?.siteName || '',
          };
        });
        setUserDefined(formattedData);
      },
      args: [siteIdData, userId],
    },
  ];

  useQueriesFnWithIdd(userDefinedQuery);

  const handleChangeSite = (value: string) => {
    const found = siteData.find((site) => site.siteName === value);
    if (found) {
      setSelectedSite(value);
      setSiteIdData(found.siteId);
      // Save the selected site to localStorage for persistence across pages
      saveSelectedSite(value, found.siteId);
    }
  };

  // Table row click option handler
  const allFunctions = {
    optionHandler: (option: string, row: Row) => {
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

  const tabs: Tab[] = [
    { label: 'History', value: 'history' },
    { label: 'UserDefine', value: 'userdefine' },
    { label: 'Active', value: 'activedata' },
  ];

  const handleTabChange = (value: string) => {
    setTabValue(value);
  };
const putMutation = useMutationFn(
     UpdateAcknowledge,
     AlarmQuery.GET_ACTIVE_ALARMS,
  )
function handleAcknowledgeChange(updatedRow: Row) {
  console.log(updatedRow);
  
  const now = new Date();

  const formatDateTime = (date: Date) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
           `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  };

  const payload = {
    ackFlag: updatedRow?.ackFlag,
    ackDate: formatDateTime(now), 
  };

 putMutation.mutate(
  {
    errorId: updatedRow?.errorId,
    error: payload,
  },
  {
  onSuccess: () => {
    toast.success(`Acknowledge on ${formatDateTime(now)}`);
  },
}

);

  setActiveAlarms((prevRows) =>
    prevRows.map((row) => (row.errorId === updatedRow.errorId ? updatedRow : row))
  );

  setTableValue((prevRows) =>
    prevRows.map((row) => (row.errorId === updatedRow.errorId ? updatedRow : row))
  );
}



  return (
    <div className="m-2.5">
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load data!')
      ) : (
        <CustomTable
          headcells={tableHead}
          rows={rows}
          pageName="Alarms"
          functions={allFunctions}
          labeldata="site:"
          tablabel="Alarms"
        onTabChange={handleTabChange as (val: String) => void}
          tabsData={tabs}
         customSelectOptions={{
  options: siteData.map((x) => x.siteName),
  selectedValue: selectedSite,
  onChange: handleChangeSite,
}}
          onAcknowledgeChange={handleAcknowledgeChange}
            
          access={{ hasCreateAccess: false, hasUpdateAccess: false }}
          hide={{ filter: false, hidden: false, download: false ,uploadDownload:true,Delete:true}}
        />
      )}

      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <Modal open={isOpen} onClose={() => setIsOpen(false)}>
            <div className="max-h-[90vh] overflow-auto bg-white p-4 rounded">
              <CustomForm
                initialValues={formFields}
                submitFunction={() => setIsOpen(false)}
                onClose={() => setIsOpen(false)}
                fields={fields}
                label="Alarm Details"
                buttonLabel="Close"
                 options={{}}
              />
            </div>
          </Modal>
        </div>
      )}
    </div>
  );
}
