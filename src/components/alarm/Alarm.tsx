import { useState, useEffect } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row,Tab } from '@/types/table';
import type { BaseProps } from '@/types/common';
import { CustomTable } from '@/components/table/customTable';
import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import { useQueriesFn } from '@/utils/common/queryUtils';
import { siteDetailsService } from '@/integrations/Services/alarmService';
interface AlarmProps extends BaseProps {}

export default function Alarm(props: AlarmProps) {
  interface Site {
    siteId: number;
    siteName: string;
  }

  interface AlarmData {
    siteId: number;
    equipmentId: number;
    displayName: string;  // Equipment Name
    dcCapacity: number;   // Capacity
    errorCode: number;
    errorMessage: string;
    lastOccurence: number; // Event Time (timestamp)
    eventOccurence: number; // Occurrence
    priority: number;     // Priority (1,2,3 -> High, Medium, Low)
  }

  const defaultValues = {
    siteName: '',
    displayName: '',
    errorCode: '',
    errorMessage: '',
    lastOccurence: '',
    eventOccurence: '',
    priority: '',
    dcCapacity: '',
  };

  // Table Columns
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

  const [tableValue, setTableValue] = useState<Array<Row>>([]);
  const [Sitedata, setSitedata] = useState<Array<Site>>([]);
  const [selectedSite, setSelectedSite] = useState('');
  const [siteIddata, setSiteIddata] = useState<number | null>(null);
  const [formFields, setFormFields] = useState<any>({});
  const [isOpen, setIsOpen] = useState(false);

  // Fetch Sites
  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: 'GET_ALL_SITE_DETAILS',
      api: async () => {
        const userId = sessionStorage.getItem('userId') || 1;
        return siteDetailsService.FetchAllSiteDetails(userId);
      },
      setState: setSitedata,
    },
  ]);

  // Auto-select first site
  useEffect(() => {
    if (Sitedata.length > 0) {
      setSiteIddata(Sitedata[0].siteId);
      setSelectedSite(Sitedata[0].siteName);
    }
  }, [Sitedata]);

  // Fetch Alarms
  useEffect(() => {
    if (siteIddata) fetchAlarms(siteIddata);
  }, [siteIddata]);

  const fetchAlarms = async (id: number) => {
    try {
      const res = await siteDetailsService.FetchErrorListBySiteId(id);
      const alarms: AlarmData[] = Array.isArray(res) ? res : [res];
      const tableData = alarms.map((a) => ({
        ...a,
        siteName: Sitedata.find((s) => s.siteId === a.siteId)?.siteName || '',
        lastOccurence: new Date(a.lastOccurence).toLocaleString(),
        priority: a.priority === 1 ? 'High' : a.priority === 2 ? 'Medium' : 'Low',
      }));
      setTableValue(tableData);
    } catch (err: any) {
      toast.error('Failed to fetch alarms: ' + err.message);
    }
  };

  // Site change handler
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

    { label: 'Equipment', value: 'total' },
    { label: 'UserDefine', value: 'active' },
    { label: 'Predefine', value: 'inactive' },
 
  
    ]
  return (
    <div className="m-2.5">
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load data!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          pageName="Alarm Table"
          functions={allFunctions}
          labeldata="site:"
          tablabel="Alarms"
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
