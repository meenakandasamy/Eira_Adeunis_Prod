import { useState } from 'react';
import { useMutationFn, useQueriesFn } from '@/utils/common/queryUtils';
import Modal from '@mui/material/Modal';
import type { Field } from '@/types/form';
import type { JSX } from 'react/jsx-runtime';
import type { HeadCell, Row } from '@/types/table';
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
} from '@/integrations/Services/roleService';
import type { BaseProps } from '@/types/common';
import type { RoleDTO, RoleUpdateDTO } from '@/modal/roleDTO';
// import { ConfirmationModal } from '@/utils/common/components/ConfirmationModal';

interface RoleProps extends BaseProps { }
export default function RolePage(props: RoleProps): JSX.Element {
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
  const [isOpen, setIsOpen] = useState(false);
  const [edit, setEdit] = useState<boolean>(false);
  const [activity, setAllActivity] = useState<Array<Activitydata>>([]);

  const [tableValue, setTableValue] = useState<Array<Row>>([]);
  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: RoleQuery.GET_ALL_ROLE,
      api: FetchAllRoles,
   setState: (data: Array<Row>) => {
    const modified = data.map((item) => ({
      ...item,
      status: item.status === 1 ? "Active" : "Inactive",
    }));
    setTableValue(modified);
  },
    },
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
        setAllActivity(modifiedData);
      },
    },
  ]);


  const putMutation = useMutationFn(UpdateRoleById, RoleQuery.GET_ALL_ROLE);
  const postMutation = useMutationFn(AddNewRole, RoleQuery.GET_ALL_ROLE);
  function onSubmit(data: RoleDTO): void {
    const currentDate = new Date().toISOString();

    const userMap = activity.map((activityInfo) => {
      const permission = data[activityInfo.activityName as keyof RoleDTO] as
        | { create: number; edit: number; view: number }
        | undefined;

      return {
        createdDate: currentDate,
        lastUpdatedDate: currentDate,
        activityId: activityInfo.activityId,
        status: 0,
        create: permission?.create ? 1 : 0,
        edit: permission?.edit ? 1 : 0,
        view: permission?.view ? 1 : 0,
        activityName: activityInfo.activityName,
      };
    });

    const payload = {
      roleName: data.roleName,
      description: data.description,
      status: Number(data.status) || 0,
      createdBy: 0,
      lastUpdatedBy: 0,
      userMap,
    };

    console.log('Payload:', payload);

    postMutation.mutate(
      { role: payload },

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
      },
    );
  }

  function onUpdate(data: RoleUpdateDTO): void {


    const currentDate = new Date().toISOString();

    const userMap = activity.map((activityInfo) => {
      const permission = data[
        activityInfo.activityName as keyof RoleUpdateDTO
      ] as { create: number; edit: number; view: number } | undefined;

      data.status = data.status === 1 ? 1 : 0;
      return {
        lastUpdatedDate: currentDate,
        createdDate: data.createdDate,
        roleMapId: data.roleMapId,
        activityId: activityInfo.activityId,
        roleId: data.roleId,
        status: data.status,
        create: permission?.create ? 1 : 0,
        edit: permission?.edit ? 1 : 0,
        view: permission?.view ? 1 : 0,
        activityName: activityInfo.activityName,
      };
    });

    const payload = {
      roleId: data.roleId,
      roleName: data.roleName,
      description: data.description,
      status: Number(data.status),
      createdBy: 0,
      lastUpdatedBy: 0,
      userMap,
    };
    console.log(payload,"ghghssj")

    putMutation.mutate(
      { roleId: data.roleId?.toString() || '', role: payload },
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
      styles: {
        wrapper: 'flex flex-col gap-1 w-[300px]',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'description',
      label: 'Description',
      type: 'text',
      placeholder: 'Description',
      styles: {
        wrapper: 'flex flex-col gap-1 w-[300px]',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      placeholder: 'status',
      styles: {
        wrapper: 'flex flex-col gap-1 w-[300px]',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
    // setroleDeleteId(null);
    // setShowDeleteConfirm(false);
  };

  // const handleConfirmDelete = () => {
  //   console.log(roleDeleteId);

  //   if (roleDeleteId) {
  //     deleteMutation.mutate(
  //       { roleId: roleDeleteId },
  //       {
  //         onSuccess: () => toast.success('Role deleted successfully!'),
  //         onError: (error: any) =>
  //           toast.error(`Failed to delete Role: ${error.message || error}`),
  //         onSettled: () => {
  //           setroleDeleteId(null);
  //           setShowDeleteConfirm(false);
  //         },
  //       },
  //     );
  //   }
  // };

  function handleOptionClick(option: string, row: Row) {
    const permissionMap = row.usermap?.reduce(
      (acc: any, item: any) => {
        acc[item.activityName] = {
          create: item.create === 1,
          edit: item.edit === 1,
          view: item.view === 1,
          roleId: item.roleId,
          roleMapId: item.roleMapId,
        };
        return acc;
      },
      {} as Record<string, { create: boolean; edit: boolean; view: boolean }>
    );

    const activityKeys = Object.keys(permissionMap || {});
    // const total = activityKeys.length;

    const allCreate = activityKeys.every(key => permissionMap[key].create);
    const allEdit = activityKeys.every(key => permissionMap[key].edit);
    const allView = activityKeys.every(key => permissionMap[key].view);

    permissionMap['Select All'] = {
      create: allCreate,
      edit: allEdit,
      view: allView
    };
    row.status = row.status === 1 ? 'Active' : 'Inactive';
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
          pageName="roles"
          functions={allFunctions}
          access={{
            hasCreateAccess: true,
            hasUpdateAccess: true,
          }}
          hide={{

            filter: false,
            hidden: false,
            download: false,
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