import { useState } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row } from '@/types/table'
// import { fileToBase64 } from '@/lib/fileToBase64';
import type { CustomerUpdateDTO, CustomerDTO } from '@/modal/customerDTO'
import { FileUpload } from '../form/fileUpload'
import type { BaseProps } from '@/types/common'
// import type { Field } from '@/types/form';
import type { JSX } from 'react/jsx-runtime'
import {
  useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
} from '@/utils/common/queryUtils'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import {
  dropdownServices,
  dropdownQuery,
} from '@/integrations/Services/dropdownService'
import {
  FetchAllCustomers,
  UpdateCustomerById,
  Deletelogo,
  AddNewCustomer,
  FetchAllsSubscription,
  FetchCompanybyId
} from '@/integrations/Services/customerService'
import type { Field } from '@/types/form'
//import { ConfirmationModal } from '@/utils/common/components/ConfirmationModal';
import { CustomerQuery } from '@/integrations/Services/customerService'
import { SiteQuery, siteServices } from '@/integrations/Services/siteService'
import { formatDate,DateTimeformat} from "@/utils/Dateformat";
import { string } from 'zod';
interface customer extends BaseProps {}
const User = sessionStorage.getItem('userId')
export const CustomerConfiguration = (props: customer): JSX.Element => {
  const { hasCreateAccess, hasUpdateAccess, session } = props
  interface Subscription {
    subscriptionId: number
    subscriptionName: string
  }
  interface country {
    countryId: number
    countryName?: string
  }
  interface State {
    stateId: number
    stateName?: string
    stateType?: string
  }
  const headCells: Array<HeadCell> = [
    {
      id: 'customerName',
      label: 'Customer Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'emailId',
      label: 'Email Id',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'country',
      label: 'Country',
      defaultView: true,
      view: true,
      filterable: true,
    },

    {
      id: 'state',
      label: 'State',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'address',
      label: 'Address',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'contactPerson',
      label: 'Contact Person',
      defaultView: false,
      view: true,
      filterable: true,
    },
    {
      id: 'mobileNumber',
      label: 'Phone Number',
      defaultView: true,
      view: true,
      filterable: true,
    },

    {
      id: 'created',
      label: 'Created On',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'status',
      label: 'Status',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'action',
      label: 'Action',
      defaultView: true,
      view: true,
      filterable: true,
    },
  ]

  const defaultValues = {
    state: '',
    address: '',
    country: '',
    contactPerson: '',
    customerName: '',
    logoName: '',
    subscriptionName: '',
    emailId: '',
    customerWebsite: '',
    subscriptionId: '',
    image:"",
    customeradditionalfield: '',
    mobileNumber: '',
    customerId: '',
    customerLogoPath:null,

    status: 'Active',
  }

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [stateDropdown, setStateDropdown] = useState<State[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState<boolean>(false)
  const[imagechange,setImagechange]= useState<boolean>(false)
  const [countrytype, setCountrytype] = useState<Array<country>>([])
  const [Subscription, setAllSubscription] = useState<Array<Subscription>>([])
  const [CountryId, setCountryId] = useState<number>(0)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [Tableloading, setTableloading]= useState<boolean>(true)
    const [apicall, setisApicall] = useState<boolean>(false)

  const trimPayloadStrings = (obj: any) => {
  const trimmed: any = {}
  Object.entries(obj).forEach(([key, value]) => {
    if (typeof value === "string") {
      trimmed[key] = value.trim() // remove spaces, tabs, newlines
    } else {
      trimmed[key] = value
    }

  })
  return trimmed
}
const state=[  {
      queryKey: CustomerQuery.GET_ALL_SUBSCRIPTION,
      api: FetchAllsSubscription,
      setState: setAllSubscription,
    },

    {
      queryKey: SiteQuery.GET_ALL_COUNTRY,
      api: siteServices.FetchSiteContry,
      setState: setCountrytype,
    },]
    useQueriesFn(state)
  
  const { isLoading, isError } = useQueriesFnWithId( [
   
    {
      queryKey: dropdownQuery.GET_COUNTRY_BASE_STATE,
      api: dropdownServices.FetchAllState,
      setState: setStateDropdown,
      id: CountryId,
    },
     {
      queryKey: CustomerQuery.GET_ALL_CUSTOMER,
      api:session.userTypeName==='OEM'?FetchCompanybyId:FetchAllCustomers,
      setState: (res: any) => {
        setTableloading(true)
        const data = Array.isArray(res) ? res : [res]
        const modified = data.map((item) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
        created:formatDate(item.createdDate)
        }))
        setTableValue(modified)
         setTableloading(false)
      },
      id:session.userTypeName==='OEM'?session.companyId:session.customerId,
    },
  ])


  const putMutation = useMutationFn(
    UpdateCustomerById,
    CustomerQuery.GET_ALL_CUSTOMER,
  )
   const deleteMutation = useMutationFn(
    Deletelogo,
    CustomerQuery.GET_ALL_CUSTOMER,
  )
  const postMutation = useMutationFn(
    AddNewCustomer,
    CustomerQuery.GET_ALL_CUSTOMER,
  )

function onSubmit(data: CustomerDTO): void {
      setisApicall(true)

  const file = data.image;
  const hasImage = file instanceof File;

 const cleanData = trimPayloadStrings(data);

  const basePayload: CustomerDTO = {
    ...cleanData,
    createdBy: String(User),
    lastUpdatedBy: String(User),
    customeradditionalfield: [],
    subscriptionId: 3,
    companyId: String(session.companyId),
    status: String(cleanData.status) === "Active" ? 1 : 0,
    logoName: cleanData.logoName || "",
    customerLogoPath: cleanData.customerLogoPath ||null,
  };

  if (!hasImage) {
    const { image, ...payload } = basePayload;
    payload.customerLogoPath = null;
    payload.logoName = ""; 

    postMutation.mutate(
      { customer: payload },
      {
        onSuccess: () => {
          toast.success("Customer added successfully!");
          setIsOpen(false);
          setFormFields(defaultValues);
          setImagechange(false);
              setisApicall(false)

        },
        onError: (error: any) => {
              setisApicall(false)

                const message = error?.response?.data?.statusDescription;
             if (message?.includes("unique_customername")) {
          toast.error("Role Name already exists");
        } else {
          toast.error(message || "Something went wrong");
        }
        },
      }
    );
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const result = reader.result as string | null;
    const base64String = result ? result.split("base64,")[1] : null;

    if (!base64String) {
      toast.error("Error converting image to Base64");
      return;
    }

    const payloadWithImage: CustomerDTO = {
      ...basePayload,
      image: base64String,
      logoName: file.name,
      customerLogoPath: null,
    };

    postMutation.mutate(
      { customer: payloadWithImage },
      {
        onSuccess: () => {
          toast.success("Customer added successfully!");
          setIsOpen(false);
          setFormFields(defaultValues);
          setImagechange(false);
        },
        onError: (error: any) => {
                const message = error?.response?.data?.statusDescription;
              if (message?.includes("unique_customername")) {
          toast.error("Customer Name already exists");
        } else {
          toast.error(message || "Something went wrong");
        }
         // toast.error("Failed to add customer.");
        },
      }
    );
  };

  reader.onerror = () => toast.error("Failed to read file. Please try again.");
  reader.readAsDataURL(file);
}


function onUpdate(data: CustomerUpdateDTO): void {
      setisApicall(true)

  const file = data.image;
  const hasImage = file instanceof File
  const cleanData = trimPayloadStrings(data);
console.log(hasImage,"hasImage");
console.log(file,"file");

  const basePayload: CustomerDTO = {
    ...cleanData,
    createdBy: String(User),
    lastUpdatedBy: String(User),
    customeradditionalfield: [],
    subscriptionId: 3,
    companyId: String(session.companyId),
    status: String(cleanData.status) === "Active" ? 1 : 0,
    logoName: cleanData.logoName ,
    customerLogoPath: cleanData.customerLogoPath ,
  };
file === null &&
  deleteMutation.mutate(
    { customerId:data.customerId?.toString()  },
    {
      onSuccess: () => {
        //toast.success("site Image successfully!");
        setIsOpen(false);
        setImagechange(false);
        setFormFields(defaultValues);
            setisApicall(false)

      },
      onError: (error: any) => {
                    setisApicall(false)
        toast.error(`Failed to update Site: ${error.message || error}`);
        setFormFields(defaultValues);
      },
    }
  );
  if (hasImage && imagechange) {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string | null;
      const base64String = result ? result.split("base64,")[1] : null;

      if (!base64String) {
        toast.error("Error converting image to Base64");
        return;
      }

      const payloadWithImage: CustomerDTO = {
        ...basePayload,
        image: base64String,
        logoName: file.name || "",
        customerLogoPath: "", // backend may auto-update this after upload
      };

      putMutation.mutate(
        { CustomerId: data.customerId, Customer: payloadWithImage },
        {
          onSuccess: () => {
            toast.success("Customer updated successfully!");
            setIsOpen(false);
            setFormFields(defaultValues);
            setImagechange(false);
          },
          onError: (error: any) => {
                const message = error?.response?.data?.statusDescription;
                  console.log(message);
                
              if (message?.includes("unique_customername")) {
          toast.error("Customer Name already exists");
        } else {
          toast.error(message || "Something went wrong");
        }
          },
        }
      );
    };

    reader.onerror = () => toast.error("Failed to read file. Please try again.");
    reader.readAsDataURL(file);
    return;
  }

  // ⚪ CASE 3: No image change → keep existing logo
  const { image, ...payload } = basePayload;
  payload.logoName = data.logoName || "";
  payload.customerLogoPath = data.customerLogoPath || "";

  putMutation.mutate(
    { CustomerId: data.customerId, Customer: payload },
    {
      onSuccess: () => {
        toast.success("Customer updated successfully!");
        setIsOpen(false);
        setFormFields(defaultValues);
        setImagechange(false);
      },
      onError: (error: any) => {
            const message = error?.response?.data?.statusDescription;
                  console.log(message);
                
              if (message?.includes("unique_customername")) {
          toast.error("Customer Name already exists");
        } else {
          toast.error(message || "Something went wrong");
        }
      },
    }
  );
}






  const fields: Array<Field> = [
    {
      name: 'customerName',
      label: 'Customer Name',
      type: 'text',
      required:true,
      placeholder: 'customerName',
    styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    // {
    //   name: 'subscriptionName',
    //   label: 'Subscription Name',
    //   type: 'select',
    //      required:true,
    //   placeholder: 'subscriptionName',
    //   styles: {
    //     wrapper: 'flex flex-col gap-1',
    //     label: 'text-sm font-medium text-gray-500',
    //     input:
    //       'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
    //   },
    // },
    {
      name: 'emailId',
      label: 'Email Id',
      type: 'text',
         required:true,
      placeholder: 'emailId',
    styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'customerWebsite',
      label: 'Customer Website',
      type: 'text',
      placeholder: 'customerWebsite',
        //  required:true,
    styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'country',
      label: 'Country',
      type: 'select',
         required:true,
      placeholder: 'Vendor Name',
      onChange: (name: string, value: any) => {
        const countryId = countrytype.find(
          (country) => country.countryName === value,
        )?.countryId
        console.log(countryId)

        if (!countryId) return
        setCountryId(countryId)
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
    styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'state',
      label: 'State',
      type: 'select',
      placeholder: 'state',
        //  required:true,
     styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'address',
      label: 'Address',
      type: 'text',
      placeholder: 'address',
         required:true,
    styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'contactPerson',
      label: 'Contact Person',
      type: 'text',
      placeholder: 'Contact Person',
         required:true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'mobileNumber',
      label: 'Mobile Number',
      type: 'text',
      placeholder: 'Mobile Number',
         required:true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      placeholder: 'Select Status',
      disabled:!edit,
         required:true,
   styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'status',
      label: 'Status',
      type: 'sele',
      placeholder: 'Select Status',
         required:true,
    styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
      {
      name: 'image',
      label: 'Customer Logo',
      type: 'file',
      required: false,
      placeholder: 'Upload Logo',
      component: FileUpload,
      onChange: (name: string, value: string) => {
        console.log(value);
        
        setImagechange(true)
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
    },
  ]
  const options = {
    status: ['Active', 'Inactive'],
    subscriptionName: Subscription.map((vendor) => vendor.subscriptionName),
   country: countrytype
    .map((country) => country.countryName)
    .filter(Boolean)
    .sort((a, b) => {
      if (a === 'India') return -1;   // India goes first
      if (b === 'India') return 1;    // India goes first
      return a.localeCompare(b);       // sort others alphabetically
    }),
  state: stateDropdown
    .filter((state) => state.stateType === 'state')
    .map((state) => state.stateName || '')
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b)),
  }

  const formStyles = {
    label: 'text-mm font-bold text-black dark:text-[var(--foreground)]',
    container:
      'flex items-center justify-center min-h-screen p-4 overflow-auto max-w-screen-xl mx-auto bg-transparent dark:bg-transparent ',
    form: 'w-[60%] max-h-[100vh] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] ',
    submitButton:
      'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white dark:bg-[var(--primary)] dark:hover:bg-[var(--primary)] dark:text-[var(--primary-foreground)]',
    cancelButton:
      'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white dark:bg-[var(--destructive)] dark:hover:bg-red-500 dark:text-[var(--destructive-foreground)]',
  }
  const handleOpen = () => {
    setFormFields(defaultValues)
    setEdit(false)
    setIsOpen(true)
  }
  const handleClose = () => {
    setIsOpen(false)
    setEdit(false)
    setFormFields(defaultValues)
  }

 function handleOptionClick(option: string, row: any) {
  console.log(row,"row");
  
  if (option === 'Edit') {
    const defaultKeys = Object.keys(defaultValues);

    const datas = defaultKeys.reduce((acc: any, key) => {
      acc[key] = row[key] ?? defaultValues[key];
      return acc;
    }, {});

    const datasvalue={
...datas,
image:row.customerLogoPath,
customerLogoPath:row.customerLogoPath
    }
     const countryId = countrytype.find(
      (country) => country.countryName === row.country
    )?.countryId;

 


    setCountryId(countryId || 0);
    setFormFields(datasvalue);
    setIsOpen(true);
    setEdit(true);
  }
}


  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }
  const tabs: Array<Tab> = [
    { label: 'Total Customer', value: 'total' },
    { label: 'Active Customer', value: 'active' },
    { label: 'Inactive Customer', value: 'inactive' },
  ]

  
   return (
    <div className="m-2.5">
      {Tableloading ? (  // 👈 Added condition for loader
        <div className="flex justify-center items-center h-[80vh]">
          <Loader />
        </div>
      ) : isError ? (
        toast.error('Failed to load customers!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          pageName="Customer Configuration"
          functions={allFunctions}
          access={{
            hasCreateAccess: hasCreateAccess,
            hasUpdateAccess: hasUpdateAccess,
          }}
          tabsData={tabs}
          tablabel="Company"
          hide={{
            add:session.userTypeName==="OEM"?!hasCreateAccess:true,
            filter: false,
            hidden: false,
            download: false,
            uploadDownload: true,
            Delete: true,
            downloadTemplate: true,
          }}
          labeldata={''}
          isdropdown={false}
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
              isapicall={apicall}
              label={edit ? 'Update Customer Details' : 'Create New Customer'}
  buttonLabel={
  edit
    ? (apicall ? 'Updating...' : 'Update')
    : (apicall ? 'Submitting...' : 'Submit')
}            />
          </Modal>
        </div>
      )}
    </div>
  )

}
