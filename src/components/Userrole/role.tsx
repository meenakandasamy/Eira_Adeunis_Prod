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
import type { BaseProps } from '@/types/common';
import type { RoleDTO, RoleUpdateDTO } from '@/modal/roleDTO';
// import { ConfirmationModal } from '@/utils/common/components/ConfirmationModal';

interface RoleProps extends BaseProps { }
export default function RolePage(props: RoleProps): JSX.Element {
    const { hasCreateAccess, hasUpdateAccess, session } = props;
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
  };
  const [formFields, setFormFields] = useState(defaultValues);
  console.log(formFields);
  
  const [isOpen, setIsOpen] = useState(false);
  const [edit, setEdit] = useState<boolean>(false);
  const [activity, setAllActivity] = useState<Array<Activitydata>>([]);
console.log(activity);

  const [tableValue, setTableValue] = useState<Array<Row>>([]);

const desiredOrder = [
  "Select All",
  "dashboard",
  "viewAnalytics",
  "report",
  "siteList",
  "customerConfiguration",
  "companyConfiguration",
  "siteConfiguration",
  "equipmentList",
  "currencyConfiguration",
  "userConfiguration",
  "userRoleConfiguration",
  "customizedAlert",
  "ftpConfiguration",
  "equipmentConfiguration",
  "equipmentCategory",
  "equipmentTypeConfiguration",
  "standardParameter",
  "industryConfiguration",
  "statusConfiguration",
  "errorConfiguration",
  "dataLoggerConfiguration",
  "defMaster",
  "userSiteMap"
];

// Sort based on the order in desiredOrder
const orderedActivity = activity.sort((a, b) => {
  const indexA = desiredOrder.indexOf(a.activityName);
  const indexB = desiredOrder.indexOf(b.activityName);
  return indexA - indexB;
});



  const { isLoading, isError } = useQueriesFn([

    {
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
        console.log(modifiedData);
        setAllActivity(modifiedData.filter(item => item.status === 1));
        // setAllActivity(modifiedData);
      },
    },
  ]);

   const StateCallQuery = [
        {
      queryKey: RoleQuery.GET_ALL_ROLE,
      api:  session.userTypeName==='OEM'?FetchCompanyId:FetchAllRoles,
   setState: (data: Array<Row>) => {
    const modified = data.map((item) => ({
      ...item,
      status: item.status === 1 ? "Active" : "Inactive",
    }));
    setTableValue(modified);
  },
   id:session.userTypeName==="OEM"?session.companyId:session.customerId
    },
   ]
    useQueriesFnWithId(StateCallQuery);
  const putMutation = useMutationFn(UpdateRoleById, RoleQuery.GET_ALL_ROLE);
  const postMutation = useMutationFn(AddNewRole, RoleQuery.GET_ALL_ROLE);
function onSubmit(data: RoleDTO): void {
  console.log(data);

  // Remove "Select All" from data
  const filteredData = { ...data };
  delete filteredData["Select All"];

const userMap = orderedActivity
  .map((activityInfo) => {
    const permission = filteredData[activityInfo.activityName as keyof RoleDTO] as
      | { create: number; edit: number; view: number }
      | undefined;

    return {
      activityId: activityInfo.activityId,
      status: 1,
      create: permission?.create ? 1 : 0,
      edit: permission?.edit ? 1 : 0,
      view: permission?.view ? 1 : 0,
    };
  })
  .filter((item) => item.activityId !== 0); 

const payload = {
  roleName: filteredData.roleName,
  companyId: Number(Idd),
  customerId: Number(Id),
  description: filteredData.description,
  status: 1,
  createdBy: Number(User),
  userMap,
};
  console.log('Payload:', payload);

  postMutation.mutate(
    { Role: payload },
    {
      onSuccess: () => {
        toast.success('Role added successfully!');
        setIsOpen(false);
        setFormFields(defaultValues);
      },
      onError: (error: any) => {
        toast.error(`Failed to add Role: ${error.message || error}`);
        setFormFields(defaultValues);
      },
    }
  );
}


  function onUpdate(data: RoleUpdateDTO): void {
 console.log(data);
 const filteredData = { ...data };

 
  const currentDate = Date.now();   
console.log(filteredData);

  type Permission = {
    create: boolean;
    edit: boolean;
    view: boolean;
    roleId: number;
    mapId: number;
  };

  const userMap = activity
    .map(activityInfo => {
      const permission = (filteredData as any)[activityInfo.activityName] as Permission | undefined;

      return {
        activityId: activityInfo.activityId,
        mapId:     permission?.mapId  ?? 0,
        status:    formFields.status === "Active" ? 1 : 0,
        create:    permission?.create ? 1 : 0,
        edit:      permission?.edit   ? 1 : 0,
        view:      permission?.view   ? 1 : 0,
      };
    })
    .filter(item => item.activityId !== 0);

  const payload = {
    roleName:      filteredData.roleName,
    companyId:     Number(Idd),
    customerId:    Number(Id),
    description:   filteredData.description,
    status:        formFields.status === "Active" ? 1 : 0,
    lastUpdatedBy: Number(User),
    userMap,
  };

    console.log(payload,"ghghssj")

    putMutation.mutate(
      { RoleId: data.roleId?.toString() || '', Role: payload },
      {
        onSuccess: () => {
          toast.success('Role updated successfully!');
          setIsOpen(false);
          setFormFields(defaultValues);
        },
        onError: (error: any) => {
          toast.error(`Failed to update Role: ${error.message || error}`);
          setFormFields(defaultValues);
        },
      },
    );
  }
  const permissionTypes = [
    { name: 'edit', label: 'Edit' },
    { name: 'create', label: 'Create' },
    { name: 'view', label: 'View' },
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
    required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
  ];
  activity.forEach((activity) => {
    fields.push({
      name: `${activity.activityName}`,
      type: 'checkbox',
      label: activity.activityName,
      values: permissionTypes,
     
      styles: {
         input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
        wrapper: 'flex flex-col gap-2 w-[300px] mt-2',
        label: 'text-sm font-medium text-gray-600',
        checkboxLabel: 'text-sm',
        checkbox:
          'mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500',
      },
    });
  });
  const options = { status: ['Active', 'Inactive'] };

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
    // setroleDeleteId(null);
    // setShowDeleteConfirm(false);
  };


  function handleOptionClick(option: string, row: Row) {
    console.log(row);
    
    const permissionMap = row.usermap?.reduce(
      (acc: any, item: any) => {
        acc[item.activityName] = {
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

    console.log(row);
    console.log('Transformed permission map:', permissionMap);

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
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load vendors!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          pageName="Role"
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
            uploadDownload:true,
            Delete:true,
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
              options={options}
              styles={formStyles}
              label={edit ? 'Update Role' : 'Create New Role'}
            />
          </Modal>
        </div>
      )}
    </div>
  );
}