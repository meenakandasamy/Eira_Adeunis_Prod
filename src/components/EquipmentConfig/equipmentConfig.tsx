// import { useState, useEffect } from 'react';
// import Modal from '@mui/material/Modal';
// import { toast } from 'sonner';
// import type { HeadCell, Row } from '@/types/table';
// import type { EquipmentdetailsUpdateDTO } from '@/modal/equipmentdetailsDTO';
// import { commonQuery } from '@/integrations/Services/commonService';
// import { FetchAllSites } from '@/integrations/Services/commonService';
// import type { BaseProps } from '@/types/common';
// import { useMutationFn, useQueriesFn } from '@/utils/common/queryUtils';
// import { CustomTable } from '@/components/table/customTable';
// import { CustomForm } from '@/components/form/customForm';
// import Loader from '@/utils/common/components/loader';
// import {
//   FetchAllStatusValues,
//   EquipmentConfigQuery,
//   UpdateEquipmentConfig,
//   FetchAllEquipmentdetailss
// } from '@/integrations/Services/equipmentconfigService';

// interface Equipment extends BaseProps {}

// export default function EquipmentConfiguration(props: Equipment) {
//   interface Type {
//     statusId: number;
//     label?: string;
//   }

//   interface Site {
//     siteId: number;
//     siteName?: string;
//   }

//   const headCells: Array<HeadCell> = [
//     { id: 'siteName', label: 'Site Name', view: true, filterable: true },
//     { id: 'displayName', label: 'Equipment Name', view: true, filterable: true },
//     { id: 'dailyGeneration', label: 'Daily Generation', view: true, filterable: true },
//     { id: 'serialNo', label: 'Serial Number', view: true, filterable: true },
//     { id: 'modbusAddress', label: 'Modbus Address', view: true, filterable: true },
//     { id: 'productionFlag', label: 'Production Flag', view: true, filterable: true },
//     { id: 'controller', label: 'Controller', view: true, filterable: true },
//     { id: 'dataLogger', label: 'Data Logger', view: true, filterable: true },
//     { id: 'statusMaster', label: 'Status Master', view: true, filterable: true },
//     { id: 'createdDate', label: 'Created Date', view: true, filterable: true },
//     { id: 'status', label: 'Status', view: true, filterable: true },
//     { id: 'action', label: 'Action', view: true, filterable: false },
//   ];

//   const [formFields, setFormFields] = useState<any>({});
//   const [equipmentTypes, setEquipmentTypes] = useState<Array<Type>>([]);
//   const [siteId, setSiteId] = useState<number>(0);
//   const [tableValue, setTableValue] = useState<Array<Row>>([]);
//   const [Sitedata, setSitedata] = useState<Array<Site>>([]);
//   const [selectedRole, setSelectedRole] = useState('');
//   const [equipmentsideid, setEquipmentsideid] = useState<Array<any>>([]);
//   const [siteIddata, setSiteIddata] = useState<number | null>(null);
//   const [isOpen, setIsOpen] = useState(false);
//   const [edit, setEdit] = useState<boolean>(false);

//   const putMutation = useMutationFn(UpdateEquipmentConfig, EquipmentConfigQuery.GET_EQUIPMENT_BY_SITE_ID);

//   const { isLoading, isError } = useQueriesFn([
//     {
//       queryKey: commonQuery.GET_USER_BASE_SITE,
//       api: FetchAllSites,
//       setState: setSitedata,
//     },
//     {
//       queryKey: EquipmentConfigQuery.GET_ALL_STATUS_LIST,
//       api: FetchAllStatusValues,
//       setState: setEquipmentTypes,
//     },
//   ]);

//   useEffect(() => {
//     if (Sitedata.length > 0) {
//       setSiteIddata(Sitedata[0].siteId);
//     }
//   }, [Sitedata]);

//   useEffect(() => {
//     if (siteIddata !== null) {
//       fetchEquipmentsBySite(siteIddata);
//     }
//   }, [siteIddata]);

//   const fetchEquipmentsBySite = async (siteId: number) => {
//     try {
//       const res = await FetchAllEquipmentdetailss(siteId);
//       const modified = res.map((item: any) => ({
//         ...item,
//         status: item.status === 1 ? 'Active' : 'Inactive',
//       }));
//       setTableValue(modified);
//       setEquipmentsideid(modified);
//     } catch (error: any) {
//       toast.error(`Failed to fetch equipment data: ${error.message || error}`);
//     }
//   };

//   function onUpdate(data: EquipmentdetailsUpdateDTO): void {
//     const siteObj = Sitedata.find((v) => v.siteName === data.siteName);
//     const payload: EquipmentdetailsUpdateDTO = {
//       ...data,
//       siteId: siteObj?.siteId || 0,
//       status: data.status === 'Active' ? 1 : 0,
//       lastUpdatedBy: Number(sessionStorage.getItem('userId')),
//     };

//     putMutation.mutate(
//       {
//         EquipmentdetailsId: data.equipmentId?.toString() || '',
//         Equipmentdetails: payload,
//       },
//       {
//         onSuccess: () => {
//           toast.success('Equipment updated successfully!');
//           setIsOpen(false);
//           setFormFields({});
//           if (siteIddata !== null) fetchEquipmentsBySite(siteIddata); // 🔄 Re-fetch after update
//         },
//         onError: (error: any) => {
//           toast.error(`Failed to update Equipment: ${error.message || error}`);
//         },
//       }
//     );
//   }

//   const fields = [
//     { name: 'siteName', label: 'Site Name', type: 'select', placeholder: 'Select site' },
//     { name: 'displayName', label: 'Equipment Name', type: 'select', placeholder: 'Enter equipment name' },
//     { name: 'dailyGenBasedOn', label: 'Daily Generation', type: 'text', placeholder: 'e.g., 12.5' },
//     { name: 'serialNo', label: 'Serial No', type: 'text', placeholder: 'e.g., 12.5' },
//     { name: 'modBusAddress', label: 'ModbusAddress', type: 'text' },
//     { name: 'prodFlag', label: 'Production Flag', type: 'text' },
//     { name: 'deviceSn', label: 'Device Sn', type: 'text' },
//     { name: 'energyCounter', label: 'Energy Counter', type: 'text' },
//     { name: 'controller', label: 'Controller', type: 'text' },
//     { name: 'dataLoggerId', label: 'Data Logger', type: 'text' },
//     { name: 'statusMasterId', label: 'Status Master ', type: 'text' },
//     { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
//   ];

//   const options = {
//     status: equipmentTypes.map((status) => status.label || ''),
//     siteName: Sitedata.map((site) => site.siteName),
//     displayName: equipmentsideid.map((equip) => equip.displayName || ''),
//   };

//   const handlechangeSite = (value: string) => {
//     setSelectedRole(value);
//     const found = Sitedata.find((site) => site.siteName === value);
//     if (found) {
//       setSiteId(found.siteId);
//       setSiteIddata(found.siteId);
//     }
//   };

//   return (
//     <div className="m-2.5">
//       {isLoading ? (
//         <Loader />
//       ) : isError ? (
//         toast.error('Failed to load data!')
//       ) : (
//         <CustomTable
//           headcells={headCells}
//           rows={tableValue}
//           pageName="Equipment Configuration"
//           functions={{
//             optionHandler: (option: any, row: any) => {
//               if (option === 'Edit') {
//                 setSiteId(row.siteId);
//                 setFormFields(row);
//                 setEdit(true);
//                 setIsOpen(true);
//               }
//             },
//           }}
//           labeldata="site:"
//           customSelectOptions={{
//             options: Sitedata.map((x) => x.siteName),
//             selectedValue: selectedRole,
//             onChange: handlechangeSite,
//           }}
//           access={{ hasCreateAccess: false, hasUpdateAccess: true }}
//           hide={{ filter: false, hidden: false, download: false }}
//         />
//       )}

//       {isOpen && (
//         <div className="fixed inset-0 flex items-center justify-center z-50">
//           <Modal open={isOpen} onClose={() => setIsOpen(false)}>
//             <div className="max-h-[90vh] overflow-auto">
//               <CustomForm
//                 initialValues={formFields}
//                 submitFunction={onUpdate}
//                 onClose={() => setIsOpen(false)}
//                 fields={fields}
//                 options={options}
//                 styles={{}}
//                 label="Update Equipment Details"
//                 buttonLabel="Update"
//               />
//             </div>
//           </Modal>
//         </div>
//       )}
//     </div>
//   );
// }
import { useState, useEffect } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row } from '@/types/table';
import type { EquipmentconfigUpdateDTO } from '@/modal/equipmentconfigDTO';
import { FetchAllSites } from '@/integrations/Services/commonService';
import type { BaseProps } from '@/types/common';
import { useMutationFn, useQueriesFn } from '@/utils/common/queryUtils';
import { CustomTable } from '@/components/table/customTable';
import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import {
  EquipmentConfigQuery,
  UpdateEquipmentConfig,
  FetchAllEquipmentdetailss,
} from '@/integrations/Services/equipmentconfigService';

interface Equipment extends BaseProps {}

export default function EquipmentConfiguration(props: Equipment) {
  interface Site {
    siteId: number;
    siteName?: string;
  }
  interface Datalogger {
    dataLoggerId: number;
    dataLoggerName?: string;
  }
  interface Statusmaster {
    statusMasterId: number;
    statusMasterName?: string;
  }

  const headCells: Array<HeadCell> = [
    { id: 'siteName', label: 'Site Name', view: true, filterable: true },
    { id: 'displayName', label: 'Equipment Name', view: true, filterable: true },
    { id: 'dailyGeneration', label: 'Daily Generation', view: true, filterable: true },
    { id: 'serialNo', label: 'Serial Number', view: true, filterable: true },
    { id: 'modbusAddress', label: 'Modbus Address', view: true, filterable: true },
    { id: 'productionFlag', label: 'Production Flag', view: true, filterable: true },
    { id: 'controller', label: 'Controller', view: true, filterable: true },
    { id: 'dataLoggerName', label: 'Data Logger', view: true, filterable: true },
    { id: 'statusMasterName', label: 'Status Master', view: true, filterable: true },
    { id: 'createdDate', label: 'Created Date', view: true, filterable: true },
    { id: 'status', label: 'Status', view: true, filterable: true },
    { id: 'action', label: 'Action', view: true, filterable: false },
  ];

  const [formFields, setFormFields] = useState<any>({});
  const [siteId, setSiteId] = useState<number>(0);
  const [tableValue, setTableValue] = useState<Array<Row>>([]);
  const [Sitedata, setSitedata] = useState<Array<Site>>([]);
  const [selectedRole, setSelectedRole] = useState('');
  const [equipmentsideid, setEquipmentsideid] = useState<Array<any>>([]);
  const [siteIddata, setSiteIddata] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [edit, setEdit] = useState<boolean>(false);
  const [dataLoggerList, setDataLoggerList] = useState<Array<Datalogger>>([]);
  const [statusMasterList, setStatusMasterList] = useState<Array<Statusmaster>>([]);

  const putMutation = useMutationFn(UpdateEquipmentConfig, EquipmentConfigQuery.GET_EQUIPMENT_BY_SITE_ID);

  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: EquipmentConfigQuery.GET_ALL_SITE_LIST,
      api: FetchAllSites,
      setState: setSitedata,
    },
      {
      queryKey: EquipmentConfigQuery.GET_DATALOGGER_LIST_BY_SITE_ID,
      api: FetchAllSites,
      setState: setSitedata,
    },
      {
      queryKey: EquipmentConfigQuery.GET_ALL_SITE_LIST,
      api: FetchAllSites,
      setState: setSitedata,
    },
  ]);

  useEffect(() => {
    if (Sitedata.length > 0) {
      setSiteIddata(Sitedata[0].siteId);
    }
  }, [Sitedata]);

  useEffect(() => {
    if (siteIddata !== null) {
      fetchEquipmentsBySite(siteIddata);
    }
  }, [siteIddata]);

  const fetchEquipmentsBySite = async (siteId: number) => {
    try {
      const res = await FetchAllEquipmentdetailss(siteId);

      const modified = res.map((item: any) => ({
        ...item,
        status: item.status === 1 ? 'Active' : 'Inactive',
        dailyGenBasedOn: item.dailyGenBasedOn === 1 ? 'Today Energy' : 'Total Energy',
        energyCounter: item.energyCounter === '1' ? 'Yes' : 'No',
        prodFlag: String(item.prodFlag),
      }));

      setTableValue(modified);
      setEquipmentsideid(modified);

      // ✅ Unique Data Logger Names
      const loggerNames = [...new Set(res.map((x: any) => x.dataLoggerName).filter(Boolean))];
      setDataLoggerList(loggerNames);

      // ✅ Unique Status Master Names
      const statusNames = [...new Set(res.map((x: any) => x.statusMasterName).filter(Boolean))];
      setStatusMasterList(statusNames);
    } catch (error: any) {
      toast.error(`Failed to fetch equipment data: ${error.message || error}`);
    }
  };



  function onUpdate(data: EquipmentconfigUpdateDTO): void {
    console.log(data,"dkjkj");
    
  const siteObj = Sitedata.find((v) => v.siteName === data.siteName);
  const loggerObj = dataLoggerList.find((v) => v.dataLoggerName === data.dataLoggerID);
  const statusMasterObj = equipmentsideid.find((v) => v.statusMasterName === data.statusMasterID);
  console.log(statusMasterObj);
  console.log(loggerObj);
  

  
  const status =String( data.status) === 'Active' ? 1 : 0
const payload: EquipmentconfigUpdateDTO = {
  equipmentId: data.equipmentId,
  siteId: siteObj?.siteId || 0,
  displayName: data.displayName,
  serialNo: data.serialNo,
  modBusAddress: data.modBusAddress,
  prodFlag: (data.prodFlag),
  controller: data.controller,
  energyCounter: data.energyCounter === 'Yes' ? '1' : '0',  // ✅ fix
   dataLoggerId: loggerObj?.dataLoggerId || 4,               // ✅ fallback to valid ID
  statusMasterId: statusMasterObj?.statusMasterId || 1,     // ✅ fallback to valid ID
  status: status,
              // ✅ must be string
 dailyGenBasedOn:
  data.dailyGenBasedOn === 'Today Energy'
    ? 1
    : data.dailyGenBasedOn === 'Total Energy'
    ? 2
    : 1, // ✅ number

  lastUpdatedBy: Number(sessionStorage.getItem('userId')),
};
console.log(payload);

 
    putMutation.mutate(
      {
        EquipmentId: payload.equipmentId?.toString() || '',
        Equipmentconfig: payload,
      },
      {
        onSuccess: () => {
          toast.success('Product updated successfully!')
          setIsOpen(false)
        //   setFormFields(defaultValues) // Reset form fields
        },
        onError: (error: any) => {
          toast.error(`Failed to update Product: ${error.message || error}`)
        //   setFormFields(defaultValues)
        },
      },
    )
  }
  const options = {
    siteName: Sitedata.map((site) => site.siteName),
    displayName: equipmentsideid.map((equip) => equip.displayName || ''),
    dailyGenBasedOn: ['Today Energy', 'Total Energy'],
    prodFlag: ['1', '2'],
    energyCounter: ['Yes', 'No'],
    status: ['Active', 'Inactive'],
    dataLoggerId: dataLoggerList,
    statusMasterId: statusMasterList,
  };

 const fields = [
  { name: 'siteName', label: 'Site Name', type: 'select', options: options.siteName },
  { name: 'displayName', label: 'Equipment Name', type: 'select', options: options.displayName },
  { name: 'dailyGenBasedOn', label: 'Daily Generation', type: 'select', options: options.dailyGenBasedOn },
  { name: 'serialNo', label: 'Serial No', type: 'text' },
  { name: 'modBusAddress', label: 'Modbus Address', type: 'text' },
  { name: 'prodFlag', label: 'Production Flag', type: 'select', options: options.prodFlag },
  { name: 'deviceSn', label: 'Device Sn', type: 'text' },
  { name: 'energyCounter', label: 'Energy Counter', type: 'select', options: options.energyCounter },
  { name: 'controller', label: 'Controller', type: 'text' },
  { name: 'dataLoggerId', label: 'Data Logger', type: 'select', options: options.dataLoggerId },
  { name: 'statusMasterId', label: 'Status Master', type: 'select', options: options.statusMasterId },
  { name: 'status', label: 'Status', type: 'select', options: options.status },
];


  const handlechangeSite = (value: string) => {
    setSelectedRole(value);
    const found = Sitedata.find((site) => site.siteName === value);
    if (found) {
      setSiteId(found.siteId);
      setSiteIddata(found.siteId);
    }
  };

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
          pageName="Equipment Configuration"
          functions={{
            optionHandler: (option: any, row: any) => {
              if (option === 'Edit') {
                setSiteId(row.siteId);
                setFormFields(row);
                setEdit(true);
                setIsOpen(true);
              }
            },
          }}
          labeldata="site:"
          customSelectOptions={{
            options: Sitedata.map((x) => x.siteName),
            selectedValue: selectedRole,
            onChange: handlechangeSite,
          }}
          access={{ hasCreateAccess: false, hasUpdateAccess: true }}
          hide={{ filter: false, hidden: false, download: false }}
        />
      )}

      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <Modal open={isOpen} onClose={() => setIsOpen(false)}>
            <div className="max-h-[90vh] overflow-auto">
              <CustomForm
                initialValues={formFields}
                submitFunction={onUpdate}
                onClose={() => setIsOpen(false)}
                fields={fields}
                options={options}
                styles={{}}
                label="Update Equipment Details"
                buttonLabel="Update"
              />
            </div>
          </Modal>
        </div>
      )}
    </div>
  );
}
