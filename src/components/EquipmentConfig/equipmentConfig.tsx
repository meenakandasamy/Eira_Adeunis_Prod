// ✅ Update your page file to properly match your service config

import { useState,useEffect} from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row } from '@/types/table';
// import type {
//   EquipmentdetailsUpdateDTO,
//   EquipmentdetailsDTO,
// } from '@/modal/equipmentdetailsDTO';
import { commonQuery } from '@/integrations/Services/commonService'
import { FetchAllSites } from '@/integrations/Services/commonService'
import type { BaseProps } from '@/types/common';
import { useMutationFn, useQueriesFn } from '@/utils/common/queryUtils';
import { CustomTable } from '@/components/table/customTable';
import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import {
  FetchAllEquipmentsBySiteId,
  FetchAllStatusValues,
  EquipmentConfigQuery,
   AddNewEquipmentConfig,
  UpdateEquipmentConfig,
} from '@/integrations/Services/equipmentconfigService';

interface Equipment extends BaseProps {}

export default function EquipmentConfiguration(props: Equipment) {
   interface Equipment {
  siteId: number;
  siteName?: string;
  displayName?: string; // ✅ add this
  // (optional, in case you want to use value/label pair)
}

  
    interface Type {
    statusId: number; 
label?: string;
  }
  
    interface Site {
    siteId: number; 
siteName?: string;
  }
   const headCells: Array<HeadCell> = [
        { id: 'siteName', label: 'Site Name', view: true, filterable: true },
    { id: 'displayName', label: 'Equipment Name', view: true, filterable: true },
    { id: 'dailyGeneration', label: 'Daily Generation', view: true, filterable: true },
    { id: 'serialNo', label: 'Serial Number', view: true, filterable: true },
    { id: 'modbusAddress', label: 'Modbus Address', view: true, filterable: true },
    { id: 'productionFlag', label: 'Production Flag', view: true, filterable: true },
    { id: 'controller', label: 'Controller', view: true, filterable: true },
    { id: 'dataLogger', label: 'Data Logger', view: true, filterable: true },
    { id: 'statusMaster', label: 'Status Master', view: true, filterable: true },
    { id: 'createdDate', label: 'Created Date', view: true, filterable: true },
    { id: 'status', label: 'Status', view: true, filterable: true },
    { id: 'action', label: 'Action', view: true, filterable: false },
  ];
  const defaultValues = {
    siteName: '',
    displayName: '',
    dailyGeneration: '',
    serialNo: '',
    modbusAddress: '',
    productionFlag: '',
    controller: '',
    dataLogger: '',
    statusMaster: '',
    createdDate: '',
    status: 'Active',
  };
  
  const [formFields, setFormFields] = useState<any>(defaultValues);
  const [equipmentCategory, setEquipmentCategory] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [edit, setEdit] = useState<boolean>(false);
  const [equipmentTypes, setEquipmentTypes] = useState<Array<Type>>([]);
  const [siteId, setSiteId] = useState<number>(0);
  const [tableValue, setTableValue] = useState<Array<Row>>([]);
const [Sitedata, setSitedata] = useState<Array<Site>>([])
  const [selectedRole, setSelectedRole] = useState('');
   const [equipmentsideid, setEquipmentsideid] = useState<Array<Equipment>>([]);
  const [siteIddata, setSiteIddata] = useState<number | null>(null)

 useEffect(() => {
    if (Sitedata.length > 0) {
      setSiteIddata(Sitedata[0].siteId)
    }
  }, [Sitedata])
  const { isLoading, isError } = useQueriesFn([
  {
      queryKey: commonQuery.GET_USER_BASE_SITE,
      api: FetchAllSites,
      setState: setSitedata,
    },
  {
  queryKey: EquipmentConfigQuery.GET_EQUIPMENT_BY_SITE_ID,
  api: FetchAllEquipmentsBySiteId,
  setState: (data: Array<Row>) => {
    const modified = data.map((item) => ({
      ...item,
      status: item.status === 1 ? "Active" : "Inactive",
    }));
    setTableValue(modified);

    // ✅ Set equipment list for dropdown
    setEquipmentsideid(modified);
  },
  id: siteIddata ?? '',
},

   {
     queryKey: EquipmentConfigQuery.GET_ALL_STATUS_LIST,
     api: FetchAllStatusValues,
     setState: setEquipmentTypes,
   },
  ])
 const putMutation = useMutationFn(
    UpdateEquipmentdetailsById,
    EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_DETAILS,
  )
  const postMutation = useMutationFn(
    AddNewEquipmentdetails,
    EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_DETAILS,
  )

  function onSubmit(data: EquipmentdetailsDTO): void {
    const siteId = Sitedata.find((v) => v.siteName === data.siteName)
    const categoryId = equipmentcatrgory.find(
      (v) => v.equipmentCategory === data.equipmentCategory,
    )
    const equipmentTypee = equipmentdata.find(
      (v) => v.equipmentType === data.equipmentType,
    )
    const PrimaryEquipment = data?.isPrimaryEquipment === 'yes' ? '1' : '2'
    const { equipmentType, equipmentCategory, siteName, ...filteredData } = data

    const payload: EquipmentdetailsDTO = {
      ...filteredData,
      equipmentTypeId: equipmentTypee?.equipmentTypeId || 0,
      equipmentCategoryId: categoryId?.categoryId || 0,
      siteId: siteId?.siteId || 2,
      createdBy: 5,
      equipmentadditionalfield: [],
      deviceSn: '',
      warrantyDate: new Date(data.warrantyDate).toISOString().split('T')[0],
      installationDate: new Date(data.installationDate)
        .toISOString()
        .split('T')[0],
      acCapacity: Number(data?.acCapacity),
      dcCapacity: Number(data?.dcCapacity),
      status: data.status === 'Active' ? 1 : 0,
      isPrimaryEquipment: Number(PrimaryEquipment),
      noOfComponents: Number(data.noOfComponents),
      primaryMapEquip: Number(data.primaryMapEquip),
    }

    console.log('Data before validation:', payload)

    postMutation.mutate(
      { equipmentDetails: payload },
      {
        onSuccess: () => {
          toast.success('Product added successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
        },
        onError: (error: any) => {
          toast.error(`Failed to add Product: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }

  function onUpdate(data: EquipmentdetailsUpdateDTO): void {
    const siteId = Sitedata.find((v) => v.siteName === data.siteName)
    const categoryId = equipmentcatrgory.find(
      (v) => v.equipmentCategory === data.equipmentCategory,
    )
    const equipmentTypee = equipmentdata.find(
      (v) => v.equipmentType === data.equipmentType,
    )
    console.log(data)

    const PrimaryEquipment = data?.isPrimaryEquipment === 'yes' ? '1' : '2'

    const { equipmentType, equipmentCategory, siteName, ...filteredData } = data
    const payload: EquipmentdetailsUpdateDTO = {
      ...filteredData,
      equipmentTypeId: equipmentTypee?.equipmentTypeId || 0,
      equipmentCategoryId: categoryId?.categoryId || 0,
      siteId: siteId?.siteId || 2,
      lastUpdatedBy: Number(sessionStorage.getItem('userId')),
      equipmentadditionalfield: [],
      deviceSn: '',
      warrantyDate: new Date(data.warrantyDate).toISOString().split('T')[0],
      installationDate: new Date(data.installationDate)
        .toISOString()
        .split('T')[0],
      acCapacity: Number(data?.acCapacity),
      dcCapacity: Number(data?.dcCapacity),
      status: data.status === 'Active' ? 1 : 0,
      isPrimaryEquipment: Number(PrimaryEquipment),
      noOfComponents: Number(data.noOfComponents),
      primaryMapEquip: Number(data.primaryMapEquip),
    }
    console.log(payload)

    putMutation.mutate(
      {
        EquipmentdetailsId: data.equipmentId?.toString() || '',
        Equipmentdetails: payload,
      },
      {
        onSuccess: () => {
          toast.success('Product updated successfully!')
          setIsOpen(false)
          setFormFields(defaultValues) // Reset form fields
        },
        onError: (error: any) => {
          toast.error(`Failed to update Product: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }
  const fields = [
    { name: 'siteName', label: 'Site Name', type: 'select', placeholder: 'Select site' },
    { name: 'displayName', label: 'Equipment Name', type: 'select', placeholder: 'Enter equipment name' },
    { name: 'dailyGeneration', label: 'Daily Generation', type: 'text', placeholder: 'e.g., 12.5' },
    { name: 'serialNo', label: 'Serial Number', type: 'text', placeholder: 'Enter serial number' },
    { name: 'modbusAddress', label: 'Modbus Address', type: 'text' },
    { name: 'productionFlag', label: 'Production Flag', type: 'text' },
    { name: 'controller', label: 'Controller', type: 'text' },
    { name: 'dataLogger', label: 'Data Logger', type: 'text' },
    { name: 'statusMaster', label: 'Status Master', type: 'text' },
    { name: 'createdDate', label: 'Created Date', type: 'text' },
    { name: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
  ];

 const options = {
  status: equipmentTypes.map((status) => status.label || ''), // ✅ dynamic status list
  equipmentsideid: equipmentsideid.map((site) => site.siteName),
  equipmentCategory: equipmentCategory.map((cat) => cat.equipmentCategory || ''),
  siteName: Sitedata.map((site) => site.siteName), // ✅ Add this line
  displayName: equipmentsideid.map((equip) => equip.displayName || ''), // ✅ for dropdown

};


const userId = sessionStorage.getItem('userId') || '';

  const handlechangeSite = (value: string) => {
  setSelectedRole(value);
  const found = Sitedata.find((site) => site.siteName === value);
  if (found) {
    setSiteId(found.siteId);
    setSiteIddata(found.siteId); // ✅ triggers re-fetch of equipment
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
            addFn: () => {
              setFormFields(defaultValues);
              setEdit(false);
              setIsOpen(true);
            },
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
          access={{ hasCreateAccess: true, hasUpdateAccess: true }}
          hide={{ filter: false, hidden: false, download: false }}
        />
      )}

      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <Modal open={isOpen} onClose={() => setIsOpen(false)}>
            <div className="max-h-[90vh] overflow-auto">
              <CustomForm
                initialValues={formFields}
                submitFunction={() => {}}
                onClose={() => setIsOpen(false)}
                fields={fields}
                options={options}
                styles={{}}
                label={edit ? 'Update Equipment Details' : 'Create New Equipment Details'}
                buttonLabel={edit ? 'Update' : 'Submit'}
              />
            </div>
          </Modal>
        </div>
      )}
    </div>
  );
}
