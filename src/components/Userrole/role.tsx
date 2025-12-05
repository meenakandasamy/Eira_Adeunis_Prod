import { useState } from 'react';
import { useMutationFn, useQueriesFn,useQueriesFnWithId } from '@/utils/common/queryUtils';
import Modal from '@mui/material/Modal';
import type { Field } from '@/types/form';
import type { JSX } from 'react/jsx-runtime';
import type { HeadCell, Row,Tab } from '@/types/table';
import { CustomTable } from '@/components/table/customTable';;
import { CustomRole } from '@/components/form/customRole';
import { toast } from 'sonner';
import Loader from '@/utils/common/components/loader';
import {
  FetchAllRoles,
 FetchAllActivity,
  AddNewRole,
  UpdateRoleById,
  RoleQuery,
  FetchCompanyId
} from '@/integrations/Services/roleService';
import {commonServices,commonQuery} from '@/integrations/Services/commonService'
import type { BaseProps } from '@/types/common';
import type { RoleDTO, RoleUpdateDTO } from '@/modal/roleDTO';

// import { ConfirmationModal } from '@/utils/common/components/ConfirmationModal';

interface RoleProps extends BaseProps { }
export default function RolePage(props: RoleProps): JSX.Element {
    const { hasCreateAccess, hasUpdateAccess, session } = props;
      const OEM = session.userTypeName === 'OEM'
    const Id = sessionStorage.getItem("customerId")
    const Idd=sessionStorage.getItem("companyId")
    const User=sessionStorage.getItem("userId")
  interface Activitydata {
    activityId: number;
    activityName: string;
    status?: number;
  }

  const headCells: Array<HeadCell> = [
    {
      id: 'roleName', label: 'Role', defaultView: true,
      view: true,
    },
     {
      id: 'customerName', label: 'Customer Name', defaultView: true,
      view: true,
    },
    {
      id: 'description', label: 'Description', defaultView: true,
      view: true,
    },
        {
      id: 'status', label: 'Status', defaultView: true,
      view: true,
    },
    {
      id: 'action', label: 'Action', defaultView: true,
      view: true,
    },
  ];

  const defaultValues = {
    roleName: '',
    description: '',
    status: 'Active',
    customerId:'',
  };
  const [formFields, setFormFields] = useState(defaultValues);
  
  const [isOpen, setIsOpen] = useState(false);
  const [edit, setEdit] = useState<boolean>(false);
  const [activity, setAllActivity] = useState<Array<Activitydata>>([]);
    const [apicall, setisApicall] = useState<boolean>(false)
  const [tableValue, setTableValue] = useState<Array<Row>>([]);
  const [customerName,setCustomerName]=useState<Array<Row>>([])

const desiredOrder = [
  { activity: "Select All",activityLabel:"Select All" },
  { activity: "dashboard",activityLabel:"Dashboard"},
    { activity:"siteList",activityLabel:"Site summary"},
  { activity: "viewAnalytics",activityLabel:"Site Analysis" },
   { activity: "alarms",activityLabel:"Alarms" },
  { activity: "report",activityLabel:"Report"},
  { activity: "customerConfiguration",activityLabel:"Customer Configuration" },
  { activity: "siteConfiguration",activityLabel:"Site Configuration" },
  { activity: "equipmentList" ,activityLabel:"Site Equipment"},
  { activity: "customizedAlert" ,activityLabel:"Customized Alarms Configuration"},
  { activity: "userConfiguration",activityLabel:"User Configuration" },
  { activity: "userRoleConfiguration",activityLabel:"User Role" },
  { activity: "ftpConfiguration", activityLabel:"FTP Configuration" },
  { activity: "equipmentConfiguration",activityLabel:"Equipment Configuration" },
  { activity: "equipmentCategory",activityLabel:"Equipment Category" },
  { activity: "equipmentTypeConfiguration",activityLabel:"Equipment Model" },
  { activity: "standardParameter" ,activityLabel:"Parameters Definition"},
  { activity: "industryConfiguration",activityLabel:"Manufacturer" },
  { activity: "statusConfiguration",activityLabel:"Status" },
   { activity: "currencyConfiguration",activityLabel:"Currency" },
  { activity: "errorConfiguration",activityLabel:"Error Codes" },
  { activity: "dataLoggerConfiguration",activityLabel:"Parameters Mapping" },
  { activity: "defMaster",activityLabel:"Parameters Mapping Template" },
  { activity: "userSiteMap",activityLabel:"Users / Sites mapping" }
];
const orderMap = new Map();
desiredOrder.forEach((item, index) => orderMap.set(item.activity, { index, label: item.activityLabel }));
const filteredAndSorted = activity
  .filter(act => orderMap.has(act.activityName))
  .sort((a, b) => orderMap.get(a.activityName).index - orderMap.get(b.activityName).index)
  .map(act => ({
    ...act,
    activityLabel: orderMap.get(act.activityName).label
  }));
const state=[     {
      queryKey: RoleQuery.GET_ALL_ACTIVITY,
      api: FetchAllActivity,
      setState: (data: any) => {
        const modifiedData = [
          {
            activityId: 0,
            activityName: 'Select All',
            status: 1,
            createdDate: '',
            lastUpdatedDate: '',
          },
          ...data,
        ];
        setAllActivity(modifiedData);
      },
    },]
    useQueriesFn(state)
   const { isLoading, isError } =useQueriesFnWithId( [
   
        {
      queryKey: RoleQuery.GET_ALL_ROLE,
      api:session.userTypeName==="OEM"?FetchCompanyId:FetchAllRoles,
 setState: (data: Array<Row>) => {
  const modified = data
    .map((item) => ({
      ...item,
      status: item.status === 1 ? "Active" : "Inactive",
    }))
    .sort((a, b) => a.roleName.localeCompare(b.roleName));

  setTableValue(modified);
},

   id:session.companyId
    },
          {
      queryKey: commonQuery.GET_ALL_CUSTOMER,
      api:commonServices.FetchAllCustomerr,
 setState: setCustomerName,
    id:session.companyId
},


 
   ])

  const putMutation = useMutationFn(UpdateRoleById, RoleQuery.GET_ALL_ROLE);
  const postMutation = useMutationFn(AddNewRole, RoleQuery.GET_ALL_ROLE);
function onSubmit(data: RoleDTO): void {
      setisApicall(true)

  const filteredData = { ...data };
  delete filteredData["Select All"];
  let hasAnyPermission = false;

  for (const activityInfo of filteredAndSorted) {
    if (activityInfo.activityId === 0) continue; // Skip Select All

    const label = activityInfo.activityLabel;
    const permission = filteredData[label];

    if (permission?.view || permission?.edit || permission?.create) {
      hasAnyPermission = true;
      break; // no need to check more
    }
  }

  // If no screen has any permission → show 1 toast & stop
  if (!hasAnyPermission) {
    toast.error("Please select at least one permission (View / Edit / Create).");
    return; // STOP SUBMIT
  }

  // STEP 3: Build userMap
  const userMap = filteredAndSorted
    .map((activityInfo) => {
      const permission = filteredData[activityInfo.activityLabel] || {};

      return {
        activityId: activityInfo.activityId,
        status: 1,
        create: permission.create ? 1 : 0,
        edit: permission.edit ? 1 : 0,
        view: permission.view ? 1 : 0,
      };
    })
    .filter((item) => item.activityId !== 0);

  // STEP 4: Build payload
  const payload = {
    roleName: filteredData.roleName,
    companyId: Number(data.customerId),
    customerId: Number(Id),
    description: filteredData.description,
    status: 1,
    createdBy: Number(User),
    userMap,
  };

  // STEP 5: Submit API call
  postMutation.mutate(
    { Role: payload },
    {
      onSuccess: () => {
        toast.success("Role added successfully!");
        setIsOpen(false);
        setFormFields(defaultValues);
                    setisApicall(false)

      },
      onError: (error: any) => {
                    setisApicall(false)

        const message = error?.response?.data?.statusDescription;
        if (message?.includes("userrole_unique_role_customer")) {
          toast.error("Role Name already exists");
        } else {
          toast.error(message || "Something went wrong");
        }
        setFormFields(defaultValues);
      },
    }
  );
}



function onUpdate(data: RoleUpdateDTO): void {
      setisApicall(true)
  const filteredData = { ...data };

  // ⭐ STEP 1: VALIDATION — At least ONE permission must be selected
  let hasAnyPermission = false;

  for (const activityInfo of filteredAndSorted) {
    if (activityInfo.activityId === 0) continue; // skip Select All

    const label = activityInfo.activityLabel;
    const permission = (filteredData as any)[label];

    if (permission?.view || permission?.edit || permission?.create) {
      hasAnyPermission = true;
      break; // No need to continue checking
    }
  }

  // ⭐ If no permission selected → block update + toast
  if (!hasAnyPermission) {
    toast.error("Please select at least one permission (View / Edit / Create).");
    return; // STOP submit
  }

  // ⭐ STEP 2: Build userMap
  type Permission = {
    create: boolean;
    edit: boolean;
    view: boolean;
    roleId: number;
    mapId: number;
  };

  const userMap = filteredAndSorted
    .map(activityInfo => {
      const permission = (filteredData as any)[activityInfo.activityLabel] as Permission | undefined;

      return {
        activityId: activityInfo.activityId,
        mapId: permission?.mapId ?? 0,
        status: formFields.status === "Active" ? 1 : 0,
        create: permission?.create ? 1 : 0,
        edit: permission?.edit ? 1 : 0,
        view: permission?.view ? 1 : 0,
      };
    })
    .filter(item => item.activityId !== 0);

  // ⭐ STEP 3: Build payload
  const payload = {
    roleName: filteredData.roleName,
    companyId: Number(Idd),
    customerId: Number(data.customerId),
    description: filteredData.description,
    status: formFields.status === "Active" ? 1 : 0,
    lastUpdatedBy: Number(User),
    userMap,
  };

  // ⭐ STEP 4: Submit PUT API
  putMutation.mutate(
    { RoleId: data.roleId?.toString() || '', Role: payload },
    {
      onSuccess: () => {
        toast.success("Role updated successfully!");
        setIsOpen(false);
        setFormFields(defaultValues);
                    setisApicall(false)
      },
      onError: (error: any) => {
                    setisApicall(false)
        const message = error?.response?.data?.statusDescription;
        if (message?.includes("userrole_unique_role_customer")) {
          toast.error("Role Name already exists");
        } else {
          toast.error(message || "Something went wrong");
        }
      },
    }
  );
}

  const permissionTypes = [
    
      { name: 'view', label: 'View' },
    { name: 'create', label: 'Create' },
   { name: 'edit', label: 'Edit' },
  ];

  const fields: Array<Field> = [
    {
      name: 'roleName',
      label: 'Role',
      type: 'text',
      placeholder: 'Role Name',
     required:true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
      ...(OEM
      ? [
     {
      name: 'customerName',
      label: 'Customer Name',
      type: 'select',
      placeholder: 'Customer Name',
        onChange: (name: string, value: any, form: any) => {
        const customerId = customerName.find(
          (c) => c.customerName === value,
        )?.customerId
        form.setFieldValue('customerId', customerId)
        setFormFields((prev: any) => ({
          ...prev,
          customerId:customerId,
          [name]: value,
        }))
      },
     required:true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    }, ]
      : []),
    {
      name: 'description',
      label: 'Description',
      type: 'text',
      placeholder: 'Description',
     required:true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
      {
      name: 'status',
      label: 'Status',
      type: 'select',
      placeholder: 'Active',
            disabled:!edit,
    required: true,
        onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
  ];
  const permissionFields = filteredAndSorted
  // .filter((activity) => activity.activityId !== 0) // skip Select All
  .map((activity) => {
    console.log(activity); // valid position

    return {
      name: `${activity.activityLabel}`,
      type: "checkbox",
      label: activity.activityLabel,
      values: permissionTypes,
      styles: {
        input:
          "w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400",
        wrapper: "flex flex-col gap-2 w-[300px] mt-2",
        label: "text-sm font-medium text-gray-600",
        checkboxLabel: "text-sm",
        checkbox:
          "mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500",
      },
    };
  });
  const options = { 
    customerName:customerName.map((data)=>data.customerName) .filter(Boolean)
      .sort((a, b) => a.localeCompare(b)),
    status: ['Active', 'Inactive'] };

   const formStyles = {
    label: 'text-sm font-bold dark:text-white text-black mb-1',
    container:
      'flex items-center justify-center min-h-screen p-4 overflow-auto',
     form: 'w-[90%] md:w-[70%] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 max-h-[90vh] overflow-auto',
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


  function handleOptionClick(option: string, row: Row) {
    
 const orderMap = new Map();
desiredOrder.forEach((item, index) => orderMap.set(item.activity, { index, label: item.activityLabel }));
const activityName=row.usermap
const filteredAndSorted = activityName
  .filter(act => orderMap.has(act.activityName))
  .sort((a, b) => orderMap.get(a.activityName).index - orderMap.get(b.activityName).index)
  .map(act => ({
    ...act,
    activityLabel: orderMap.get(act.activityName).label
  }));

console.log(filteredAndSorted);
    
    const permissionMap = filteredAndSorted?.reduce(
      (acc: any, item: any) => {
        acc[item.activityLabel] = {
          create: item.create === 1,
          edit: item.edit === 1,
          view: item.view === 1,
          roleId: item.roleId,
          mapId: item.mapId,
        };
        return acc;
      },
      {} as Record<string, { create: boolean; edit: boolean; view: boolean }>
    );

    const activityKeys = Object.keys(permissionMap || {});
    const allCreate = activityKeys.every(key => permissionMap[key].create);
    const allEdit = activityKeys.every(key => permissionMap[key].edit);
    const allView = activityKeys.every(key => permissionMap[key].view);

    permissionMap['Select All'] = {
      create: allCreate,
      edit: allEdit,
      view: allView
    };

    const datats = {
      ...permissionMap,
      ...row,
    };

     if (option === 'Edit') {
      setFormFields(datats);
      setIsOpen(true);
      setEdit(true);
    }
  }



  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  };
    const tabs:Array<Tab>=[
       
      { label: 'Total Role', value: 'total' },
      { label: 'Active Role', value: 'active' },
      { label: 'Inactive Role', value: 'inactive' },
   
    
      ]

 return (
  <div className="m-2.5">
    {isLoading ? ( // 👈 Loader shows during fetch or empty transition
      <div className="flex justify-center items-center h-[80vh]">
        <Loader />
      </div>
    ) : isError ? (
      toast.error('Failed to load vendors!')
    ) : (
      <CustomTable
        headcells={headCells}
        rows={tableValue}
        pageName="User Role"
        tabsData={tabs}
        isdropdown={false}
        functions={allFunctions}
        access={{
          hasCreateAccess: hasCreateAccess,
          hasUpdateAccess: hasUpdateAccess,
        }}
        hide={{
          add: !hasCreateAccess,
          filter: false,
          hidden: false,
          download: false,
          uploadDownload: true,
          downloadTemplate: true,
          Delete: true,
        }}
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
          <CustomRole
            initialValues={formFields}
            submitFunction={(data) =>
              edit ? onUpdate(data) : onSubmit(data)
            }
            onClose={handleClose}
            fields={fields}
            fielddata={permissionFields}
            options={options}
            styles={formStyles}
            label={edit ? 'Update Role Details' : 'Create New Role'}
          />
        </Modal>
      </div>
    )}
  </div>
);

}