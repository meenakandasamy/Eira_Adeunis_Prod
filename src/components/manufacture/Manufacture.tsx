import { useState } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row ,Tab} from '@/types/table';
import { useRouter } from '@tanstack/react-router';
import type { BaseProps } from '@/types/common'
import type { JSX } from 'react/jsx-runtime';
import { useMutationFn, useQueriesFn } from '@/utils/common/queryUtils';
import { CustomTable } from '@/components/table/customTable';
import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import { equipmentMakeService, EquipmentMakeQuery } from '@/integrations/Services/manufactureService';
interface Manufacture extends BaseProps {}
  export const Manufacture = (props: Manufacture): JSX.Element => {
  const { hasCreateAccess, hasUpdateAccess, session } = props;
  const router = useRouter();

  // ------------------ Table Columns ------------------
  const headCells: Array<HeadCell> = [
    { id: 'manufactureName', label: 'Manufacturer', defaultView: true, view: true, filterable: true },
    { id: 'categoryName', label: 'Category Names', defaultView: true, view: true, filterable: true },
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: true },
  ];

  // ------------------ Default Form Values ------------------
  const defaultValues = { equipmentMakeId: '', manufactureName: '', categoryName: '' };

  // ------------------ States ------------------
  const [formFields, setFormFields] = useState<any>(defaultValues);
  const [isOpen, setIsOpen] = useState(false);
  const [edit, setEdit] = useState<boolean>(false);
  const [equipmentMakes, setEquipmentMakes] = useState<Array<any>>([]);
  const [Tableloading, setTableloading] = useState<boolean>(true);
    const [apicall, setisApicall] = useState<boolean>(false)
  const [categories, setCategories] = useState<Array<any>>([]);
  const [categoryOptions, setCategoryOptions] = useState<string[]>([]);

  // ------------------ Fetch Data ------------------
  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: EquipmentMakeQuery.GET_ALL_EQUIPMENT_MAKE,
      api: equipmentMakeService.FetchAllEquipmentMake,
      setState: setEquipmentMakes,
    },
    {
      queryKey: EquipmentMakeQuery.GET_ALL_CATEGORY_LIST,
      api: equipmentMakeService.FetchAllCategoryList,
      setState: (data: Array<any>) => {
        setCategories(data);
setCategoryOptions(
  data
    .map((c) => c.equipmentCategory || '')
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b))
);
      },
    },
  ]);

  // ------------------ Data Mapping ------------------
  const categoryMap = categories.reduce((acc: Record<number, string>, cat) => {
    acc[cat.categoryId] = cat.equipmentCategory;
    return acc;
  }, {});

const mappedTable = equipmentMakes
  .map((item) => {
    const categoryNames = (item.equipmentCategoryIds || [])
      .map((catId: number) => categoryMap[catId])
      .filter((name: string | undefined) => name && name.trim() !== "")
      .sort((a, b) => a.localeCompare(b)); // sort inside row

    return {
      equipmentMakeId: item.equipmentMakeId,
      manufactureName: item.equipmentMakeName || 'N/A',
      categoryName: categoryNames.join(', '),
    };
  })
  // 🔥 SORT TABLE ROWS ALPHABETICALLY BY CATEGORY NAME
  .sort((a, b) => a.categoryName.localeCompare(b.categoryName));

const sortedTable = mappedTable.sort((a, b) =>
  a.manufactureName.localeCompare(b.manufactureName)
);

  // ------------------ Mutations ------------------
  const postMutation = useMutationFn(equipmentMakeService.AddNewEquipmentMake, EquipmentMakeQuery.GET_ALL_EQUIPMENT_MAKE);
  const putMutation = useMutationFn(equipmentMakeService.UpdateEquipmentMake, EquipmentMakeQuery.GET_ALL_EQUIPMENT_MAKE);

  // ------------------ Form Submit ------------------
  function onSubmit(data: any): void {
        setisApicall(true)
    const selectedCategory = categories.find((cat) => cat.equipmentCategory === data.categoryName);
    const payload = {
      equipmentMakeName: data.manufactureName,
      equipmentCategoryIds: selectedCategory ? [selectedCategory.categoryId] : [],
    };

    postMutation.mutate(payload, {
      onSuccess: () => {
        toast.success('Manufacture added successfully!');
        setIsOpen(false);
        setFormFields(defaultValues);
                    setisApicall(false)
      },
      onError: (error: any) => {
                    setisApicall(false)
        toast.error(`Failed to add Manufacture: ${error.message || error}`);
      },
    });
  }

  function onUpdate(data: any): void {
        setisApicall(true)
    const selectedCategory = categories.find((cat) => cat.equipmentCategory === data.categoryName);
    const payload = {
      equipmentMakeId: data.equipmentMakeId,
      equipmentMakeName: data.manufactureName,
      equipmentCategoryIds: selectedCategory ? [selectedCategory.categoryId] : [],
    };

    putMutation.mutate(payload, {
      onSuccess: () => {
        toast.success('Manufacture updated successfully!');
        setIsOpen(false);
        setFormFields(defaultValues);
                    setisApicall(false)
      },
      onError: (error: any) => {
                    setisApicall(false)
        toast.error(`Failed to update Manufacture: ${error.message || error}`);
      },
    });
  }

  // ------------------ Form Fields ------------------
  const fields: Array<Field> = [
    {
      name: 'manufactureName',
      label: 'Manufacturer',
      type: 'text',
      placeholder: 'Enter Manufacture Name',
      required: true,
        styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'categoryName',
      label: 'Category Names',
      type: 'select',
      placeholder: 'Select Category',
     required: true,
    styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ];

  const options = { categoryName: categoryOptions };

  // ------------------ Form Styles ------------------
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


  // ------------------ Handlers ------------------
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
      const datas = { ...defaultValues, ...row };
      setFormFields(datas);
      setIsOpen(true);
      setEdit(true);
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  };
   const tabs:Array<Tab>=[
     

  
    ]
  // ------------------ JSX ------------------
  return (
  <div className="m-2.5">
    {isLoading  ? ( // Show loader when loading or table empty
      <div className="flex justify-center items-center h-[80vh]">
        <Loader />
      </div>
    ) : isError ? (
      toast.error('Failed to load data!')
    ) : (
      <CustomTable
        headcells={headCells}
        rows={sortedTable}
        pageName="Manufacturer"
        functions={allFunctions}
        access={{
          hasCreateAccess: hasCreateAccess,
          hasUpdateAccess: hasUpdateAccess,
        }}
        tabsData={tabs}
        labeldata={''}
        isdropdown={false}
        tablabel="Manufacturer"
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
          <CustomForm
            initialValues={formFields}
            submitFunction={(data) => (edit ? onUpdate(data) : onSubmit(data))}
            onClose={handleClose}
            fields={fields}
            options={options}
            isapicall={apicall}
            styles={formStyles}
            label={edit ? 'Update Manufacturer Details' : 'Create New Manufacturer'}
  buttonLabel={
  edit
    ? (apicall ? 'Updating...' : 'Update')
    : (apicall ? 'Submitting...' : 'Submit')
}          />
        </Modal>
      </div>
    )}
  </div>
);

}
