import { useState  } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row } from '@/types/table';
import type {   SiteUpdateDTO,
  SiteDTO, } from '@/modal/siteDTO';
import { useRouter } from '@tanstack/react-router'
import type { BaseProps } from '@/types/common';
// import type { Field } from '@/types/form';
import type { JSX } from 'react/jsx-runtime';
import { useMutationFn, useQueriesFn ,useQueriesFnWithId} from '@/utils/common/queryUtils';
import { CustomTable } from '@/components/table/customTable';
 import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import { dropdownServices, dropdownQuery } from '@/integrations/Services/dropdownService';
import {
FetchAllstandardparameters,
AddNewstandardparameter,
UpdatestandardparameterById,
} from '@/integrations/Services/standardParameterService';
import {
 standardparameterServices,
  standardparameterQuery
} from '@/integrations/Services/standardParameterService';
export default function SiteConfiguration(): JSX.Element {
    const router = useRouter()
  const headCells: Array<HeadCell> = [
    { id: 'stdParameterName', label: 'Parameter Name ', defaultView: true, view: true, filterable: true },
    { id: 'stdUom', label: 'UOM', defaultView: true, view: true, filterable: true },
    { id: 'description', label: 'Description', defaultView: true, view: true, filterable: true },
 
    { id: 'status', label: 'Status', defaultView: true, view: true, filterable: true },
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: true },
  ];
    const User=sessionStorage.getItem("userId")
  const defaultValues = {
    address: '',
    city: '',
    combinedDataLogger: '',
    energyGenBasedOn: '',
    latitude: '',
    longitude: '',
    multipleController: '',
    installationCapacity:'',
    sectorType:"",
    state:"",
    siteName: '',
    siteType: '',
    timezoneName: '',
    country: '',
    postalCode: '',
    siteId:'',
    status: 'Active',
    createdBy: 2,
  };

  const [formFields, setFormFields] = useState<any>(defaultValues);
  const [isOpen, setIsOpen] = useState(false);
  const [tableValue, setTableValue] = useState<Array<Row>>([]);

  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: standardparameterQuery. GET_ALL_STANDARDPARAMETER,
      api: FetchAllstandardparameters,
      setState: (data: Array<Row>) => {
    const modified = data.map((item) => ({
      ...item,
      status: item.status === 1 ? "Active" : "Inactive",
    }));
    setTableValue(modified);
  },
    },


  ]);
 

  const putMutation = useMutationFn(
    UpdatestandardparameterById,
   standardparameterQuery.GET_ALL_STANDARDPARAMETER,
  );
  const postMutation = useMutationFn(
    AddNewstandardparameter,
  standardparameterQuery.GET_ALL_STANDARDPARAMETER,
  );

function onSubmit(data: SiteDTO): void {


  const payload: SiteDTO = {
   
  };

  console.log('Payload for submission:', payload);

  postMutation.mutate(
    { Site: payload },
    {
      onSuccess: () => {
        toast.success('Site added successfully!');
        setIsOpen(false);
        setFormFields(defaultValues);
      },
      onError: (error: any) => {
        toast.error(`Failed to add Site: ${error.message || error}`);
        setFormFields(defaultValues);
      },
    }
  );
}


  function onUpdate(data: SiteUpdateDTO): void {


  const payload: SiteUpdateDTO = {
    
  };

    console.log('Data before validation:', payload);
    console.log(data.siteId);
    putMutation.mutate(
      { siteId: data.siteId?.toString() || '', site: payload },
      {
        onSuccess: () => {
          toast.success('Site updated successfully!');
          setIsOpen(false);
          setFormFields(defaultValues); // Reset form fields
        },
        onError: (error: any) => {
          toast.error(`Failed to update Product: ${error.message || error}`);
          setFormFields(defaultValues);
        },
      },
    );
  }
  const fields: Array<Field> = [
  
         {
      name: 'status',
      label: 'Status',
      type: 'select',
      placeholder: 'Unit Price',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ];
  const options = {

     status: [
      'Active',
      'InActive',
    ],
 
  };

  const formStyles = {
    label: 'text-sm font-bold text-black mb-1',
    container:
      'flex items-center justify-center min-h-screen p-4 overflow-auto',
    form: 'w-[90%] md:w-[70%] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white max-h-[90vh] overflow-auto',
    submitButton:
      'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white',
    cancelButton:
      'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white',
  };

  const handleOpen = () => {
    setFormFields(defaultValues); 
    setEdit(false); 
    setIsOpen(true);
  };
  const handleClose = () => {
    setIsOpen(false);
    setEdit(false); 
    setFormFields(defaultValues); 

  };



function handleOptionClick(option: string, row: any) {
  if (option === 'Edit') {
   
    setFormFields(Row);
    setIsOpen(true);
    setEdit(true);
  }
}

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  };

  const handleSiteNameClick = (row: Row) => {
    console.log(row.siteId,row?.siteName);
    
  router.navigate({
    to: '/user/siteoverview',
    search: {
      siteName: row.siteName,
      siteId: row.siteId // Pass only what's needed
    },
  });
};
console.log(tableValue);
console.log(headCells);


  return (
    <div className="m-2.5">
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load products!')
      ) : (

        <CustomTable
          headcells={headCells}
          rows={tableValue}
          pageName="Standard Parameter"
          functions={allFunctions}
          access={{
            hasCreateAccess: true,
            hasUpdateAccess: true,
          }}
            labeldata={""} 
          isdropdown={false}
          tablabel="Site"
          hide={{
           add:false,
            filter: false,
            hidden: false,
            download: false,
          }}
               onClick={handleSiteNameClick}
          clickableColumn="siteName"
        />
        
      )}
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <Modal
            open={isOpen}
            onClose={handleClose}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <CustomForm
              initialValues={formFields}
              submitFunction={(data) =>
                edit ? onUpdate(data) : onSubmit(data)
              }
              onClose={handleClose}
              fields={fields}
              options={options}
              styles={formStyles}
              label={edit ? 'Update Site Details' : 'Create New Site'}
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  );
}
