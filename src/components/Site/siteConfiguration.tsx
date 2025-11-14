import { useEffect, useState } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { SiteUpdateDTO, SiteDTO } from '@/modal/siteDTO'
import { useQueryClient } from "@tanstack/react-query";
import type { JSX } from 'react/jsx-runtime'
import {
  useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
} from '@/utils/common/queryUtils'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import type { BaseProps } from '@/types/common'
import {
  dropdownServices,
  dropdownQuery,
} from '@/integrations/Services/dropdownService'
import {
  FetchAllSites,
  AddNewSite,
  UpdateSiteById,
  DeleteSiteImage,
  FetchSitebycompanyId,
} from '@/integrations/Services/siteService'
import {
  commonQuery,
  commonServices,
} from '@/integrations/Services/commonService'
import { SiteQuery, siteServices } from '@/integrations/Services/siteService'
import type { Field } from '@/types/form'
interface siteConfiguration extends BaseProps {}
export const SiteConfiguration = (props: siteConfiguration): JSX.Element => {
  const { hasCreateAccess, hasUpdateAccess, session } = props
  const companyId = sessionStorage.getItem('companyId')
  interface State {
    stateId: number
    stateName?: string
  }
  interface country {
    countryId: number
    countryName?: string
  }
  interface datalogger {  
    siteId: number
    siteName?: string
  }
  interface units {
    unitsId: number
    units?: string
  }
  interface status {
    label?: number
    value?: string
  }
  interface customer {
    customerId?: number
    customerName?: string
  }
  interface site {
    siteId?: number
    siteName?: string
  }
  const headCells: Array<HeadCell> = [
    {
      id: 'siteName',
      label: 'Site Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'customerName',
      label: 'Customer Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'alertsEmailId',
      label: ' Alarms Email Id',
      defaultView: false,
      view: false,
      filterable: true,
    },
    {
      id: 'subsEmailId',
      label: ' Subscription Alarms Email Id',
      defaultView: false,
      view: false,
      filterable: true,
    },
    {
      id: 'mobileNumber',
      label: 'Alarms Mobile Number',
      defaultView: false,
      view: false,
      filterable: true,
    },
    {
      id: 'installationCapacity',
      label: ' Installation Capacity',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'units',
      label: 'Unit',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'latitude',
      label: 'Latitude',
      defaultView: false,
      view: false,
      filterable: true,
    },
    {
      id: 'longitude',
      label: 'Longitude',
      defaultView: false,
      view: false,
      filterable: true,
    },
    {
      id: 'timezoneName',
      label: 'Time Zone',
      defaultView: false,
      view: false,
      filterable: true,
    },
    {
      id: 'address',
      label: 'Address',
      defaultView: false,
      view: false,
      filterable: true,
    },
    {
      id: 'postalCode',
      label: 'Postal Code',
      defaultView: false,
      view: false,
      filterable: true,
    },
    {
      id: 'country',
      label: 'Country',
      defaultView: false,
      view: false,
      filterable: true,
    },
    {
      id: 'state',
      label: 'State',
      defaultView: false,
      view: false,
      filterable: true,
    },
    {
      id: 'city',
      label: 'City',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'multipleController',
      label: 'Multiple Parameters Mapping',
      defaultView: false,
      view: false,
      filterable: true,
    },

    {
      id: 'combinedDataLogger',
      label: 'Combined DataLogger',
      defaultView: false,
      view: false,
      filterable: true,
    },
    {
      id: 'combinedSites',
      label: 'Combined Sensor',
      defaultView: false,
      view: false,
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
      id: 'createdDate',
      label: 'Created on',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'lastUpdatedDate',
      label: 'Updated on',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'action',
      label: 'Action',
      defaultView: false,
      view: true,
      filterable: true,
    },
  ]

  const User = sessionStorage.getItem('userId')
  const CutomerId = sessionStorage.getItem('customerId')
  const defaultValues = {
    address: '',
    city: '',
    combinedDataLogger: '',
    energyGenBasedOn: '',
    latitude: '',
    longitude: '',
    multipleController: '',
    installationCapacity: '',
    state: '',
    siteName: '',
    timezoneName: '',
    country: '',
    postalCode: '',
    siteId: '',
    units: '',
    subsEmailId: '',
    alertsEmailId: '',
    mobileNumber: '',
    siteImage: '',
    customerName: '',

    alertsEmailIdToggle: false,
    subsEmailIdToggle: false,
    mobileNumberToggle: false,
    status: 'Active',
    userName: [], // Add userName as empty array for multiselect
    combinedSites: '', // Add combinedSites as empty array for multiselect
    listCombinedDataloggerSites: [],
    siteNames: [],
  }

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState<boolean>(false)
  const [timezone, setTimezone] = useState<Array<any>>([])
  const [sectortype, setSectortype] = useState<Array<any>>([])
  const [countrytype, setCountrytype] = useState<Array<country>>([])
  const [combineddataloggersite, setCombineddataloggersite] = useState<Array<datalogger>>([])
  const [sitetype, setSitetype] = useState<Array<any>>([])
  const [stateDropdown, setStateDropdown] = useState<State[]>([])
  const [CountryId, setCountryId] = useState<number>(0)
  const [customerId, setCustomerId] = useState<number>(0)
  const [unitdata, setUnits] = useState<Array<units>>([])
  const [status, setStatus] = useState<Array<status>>([])
  const [customer, setCustomer] = useState<Array<customer>>([])
  const [sitelist, setSitelist] = useState<Array<site>>([])
  const [Userlist, setUserlist] = useState<Array<any>>([])
  const [maplist, setMaplist] = useState<any[]>([])
   const[imagechange,setImagechange]= useState<boolean>(false)
   const queryClient = useQueryClient();

  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: SiteQuery.GET_ALL_SITE_TYPE,
      api: siteServices.FetchAllSiteType,
      setState: setSitetype,
    },
    {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices.FetchStatusList,
      setState: setStatus,
    },

    {
      queryKey: SiteQuery.GET_ALL_TIME_ZONE,
      api: siteServices.FetchAllTimeZone,
      setState: setTimezone,
    },
    {
      queryKey: SiteQuery.GET_ALL_SECTOR_TYPE,
      api: siteServices.FetchAllSectorType,
      setState: setSectortype,
    },
    {
      queryKey: SiteQuery.GET_ALL_COUNTRY,
      api: siteServices.FetchSiteContry,
      setState: setCountrytype,
    },

    {
      queryKey: SiteQuery.GET_ALL_CAPACITY_UNITS,
      api: siteServices.FetchAllUnits,
      setState: setUnits,
    },
  ])
  const StateCallQuery = [
    {
      queryKey: dropdownQuery.GET_COUNTRY_BASE_STATE,
      api: dropdownServices.FetchAllState,
      setState: setStateDropdown,
      id: CountryId,
    },
    {
      queryKey: SiteQuery.GET_ALL_SITELIST,
      api: siteServices.FetchSitebycustomerId,
      setState: setSitelist,
      id: customerId,
    },
    {
      queryKey: SiteQuery.GET_ALL_SITEMAP,
      api: siteServices.FetchAllSitemap,
      setState: setMaplist,
      id: session.companyId,
    },

    {
      queryKey: commonQuery.GET_ALL_CUSTOMER,
      api: commonServices.FetchAllCustomerr,
      setState: setCustomer,
      id: companyId,
    },
    {
      queryKey: commonQuery.GET_ALL_USER,
      api: commonServices.FetchAllUser,
      setState: setUserlist,
      id: companyId,
    },
    {
      queryKey: SiteQuery.GET_ALL_SITE,
      api: FetchSitebycompanyId,
      setState: (data: Array<Row>) => {
        const modified = data.map((item) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
        }))
        setTableValue(modified)
      },
      id: session.companyId,
    },
  ]
  useQueriesFnWithId(StateCallQuery)

  useEffect(() => {
    if (Array.isArray(sitelist) && sitelist.length > 0) {
      setCombineddataloggersite(
        sitelist.map((siteItem) => ({
          siteId: Number(siteItem.siteId),
          siteName: siteItem.siteName,
        })),
      )
    } else {
      setCombineddataloggersite([])
    }
  }, [sitelist])

  useEffect(() => {
    setFormFields((prev: any) => {
      const ids = prev.listCombinedDataloggerSites
      if (!Array.isArray(ids) || ids.length === 0) {
        if (!Array.isArray(prev.siteNames) || prev.siteNames.length === 0) {
          return prev
        }
        return {
          ...prev,
          siteNames: [],
        }
      }

      const selectedNames = combineddataloggersite
        .filter((siteItem) =>
          ids
            .map((id: number | string) => Number(id))
            .includes(Number(siteItem.siteId)),
        )
        .map((siteItem) => siteItem.siteName)
        .filter((name): name is string => Boolean(name))

      const currentNames = Array.isArray(prev.siteNames)
        ? prev.siteNames
        : []

      const hasChanged =
        selectedNames.length !== currentNames.length ||
        selectedNames.some((name) => !currentNames.includes(name))

      if (!hasChanged) {
        return prev
      }

      return {
        ...prev,
        siteNames: selectedNames,
      }
    })
  }, [combineddataloggersite, formFields.listCombinedDataloggerSites])

  const putMutation = useMutationFn(UpdateSiteById, SiteQuery.GET_ALL_SITE,SiteQuery.GET_ALL_SITEMAP)
  const deleteMutation = useMutationFn(DeleteSiteImage, SiteQuery.GET_ALL_SITE,SiteQuery.GET_ALL_SITEMAP)
  const postMutation = useMutationFn(AddNewSite, SiteQuery.GET_ALL_SITE,SiteQuery.GET_ALL_SITEMAP)

 function onSubmit(data: SiteDTO): void {
  if (data.mobileNumber && data.countryCode) {
    data.mobileNumber = `${data.countryCode}${data.mobileNumber}`;
  }
   const siteName = sitelist.find((v) => v.siteName === data.combinedSites);
      const customerName = customer.find((v) => v.customerName === data.customerName);
   console.log(siteName,"siteName");
   const siteNameId=siteName?.siteId===undefined?true:false

   
  const onlyTimezone = data.timezoneName.split(")")[1]?.trim();
  const selectedTimezone = timezone.find(
    (v) => v.timezoneName === onlyTimezone
  );

  const matchedSites = Userlist.filter((site) =>
    formFields.userName && Array.isArray(formFields.userName)
      ? formFields.userName.includes(site.userName)
      : false
  ).map((site) => site.userId);

  const selectedSite = sitetype.find((v) => v.siteType === data.siteType);

  const combinedDataLoggerValue =
    String(data.combinedDataLogger) === "Yes" ? true : false;
  const multipleControllerValue =
    String(data.multipleController) === "Yes" ? true : false;
  const statusdata = status.find((v) => v.label === String(data.status));

  const {
    combinedDataLogger,
    multipleController,
    siteId,
    alertsEmailIdToggle,
    subsEmailIdToggle,
    mobileNumberToggle,
    siteNames: _siteNames,
    ...filteredData
  } = data as SiteDTO & { siteNames?: string[] };

  const combinedSiteIds = Array.isArray(formFields.listCombinedDataloggerSites)
    ? formFields.listCombinedDataloggerSites
        .map((id: number | string) => Number(id))
        .filter((id: number) => !Number.isNaN(id))
    : []

  const file = data.siteImage;

  // 🟡 Case 1: No image selected → directly submit
  if (!imagechange) {
    const payload: SiteDTO = {
      ...filteredData,
      installationCapacity: String(data.installationCapacity),
      latitude: String(data.latitude),
      longitude: String(data.longitude),
      postalCode: String(data.postalCode),
      energyGenBasedOn: 0,
      multipleController: multipleControllerValue,
      siteLocationUrl: "https://www.google.com/maps",
      timezoneId: Number(selectedTimezone?.timezoneId),
      energyCounter: "0",
      isAlertEmailActive: Boolean(data.alertsEmailIdToggle),
      isSubscriptionEmailActive: Boolean(data.subsEmailIdToggle),
      isMobileAlertActive: Boolean(data.mobileNumberToggle),
      status: Number(statusdata?.value),
      customerId: Number(customerName?.customerId),
      createdBy: String(User),
      sectorTypeId:1,
      siteReference: "IN-ANUT-45",
      combinedDataLogger: combinedDataLoggerValue,
      sitedetailadditionalfield: [],
      siteTypeId: selectedSite?.siteTypeId||1,
      userIds: matchedSites,
      listCombinedDataloggerSites: combinedDataLoggerValue
        ? combinedSiteIds
        : [],
 combinedSites: siteName?.siteId ,

    };

if (siteNameId) {
  delete payload.combinedSites;
}
console.log(payload,"payload");

    postMutation.mutate(
      { Site: payload },
      {
        onSuccess: () => {
          toast.success("Site added successfully!");
          setIsOpen(false);
          setImagechange(false)
          setFormFields(defaultValues);
        },
        onError: (error: any) => {
          toast.error(`Failed to add Site: ${error.message || error}`);
          setFormFields(defaultValues);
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

    const payload: SiteDTO = {
      ...filteredData,
      installationCapacity: String(data.installationCapacity),
      latitude: String(data.latitude),
      longitude: String(data.longitude),
      postalCode: String(data.postalCode),
      energyGenBasedOn:0,
      multipleController: multipleControllerValue,
      siteLocationUrl: "https://www.google.com/maps",
      timezoneId: Number(selectedTimezone?.timezoneId),
      energyCounter: "0",
          customerId: Number(customerName?.customerId),
      isAlertEmailActive: Boolean(data.alertsEmailIdToggle),
      isSubscriptionEmailActive: Boolean(data.subsEmailIdToggle),
      isMobileAlertActive: Boolean(data.mobileNumberToggle),
      status: Number(statusdata?.value),
      createdBy: String(User),
      sectorTypeId:  1,
      siteReference: "IN-ANUT-45",
      siteImage: base64String,
      combinedDataLogger: combinedDataLoggerValue,
      sitedetailadditionalfield: [],
      siteTypeId: selectedSite?.siteTypeId || 1,
      userIds: matchedSites,
      listCombinedDataloggerSites: combinedDataLoggerValue
        ? combinedSiteIds
        : [],
    };
if (siteNameId) {
  delete payload.combinedSites;
}
    postMutation.mutate(
      { Site: payload },
      {
        onSuccess: () => {
          toast.success("Site added successfully!");
          setIsOpen(false);
          setImagechange(false)
          setFormFields(defaultValues);
        },
        onError: (error: any) => {
          toast.error(`Failed to add Site: ${error.message || error}`);
          setFormFields(defaultValues);
        },
      }
    );
  };

  reader.onerror = () => {
    toast.error("Failed to read file. Please try again.");
  };

  reader.readAsDataURL(file);
}


 function onUpdate(data: SiteUpdateDTO): void {
  const statusdata = status.find((v) => v.label === String(data.status));
  const onlyTimezoneUpdate = String(data.timezoneName || "")
    .split(")")[1]
    ?.trim();
    const combinedSiteIds = Array.isArray(formFields.listCombinedDataloggerSites)
    ? formFields.listCombinedDataloggerSites
        .map((id: number | string) => Number(id))
        .filter((id: number) => !Number.isNaN(id))
    : []
  const selectedTimezone = timezone.find(
    (v) => v.timezoneName === onlyTimezoneUpdate
  );
      const customerName = customer.find((v) => v.customerName === data.customerName);
     const siteName = sitelist.find((v) => v.siteName === data.combinedSites);
   const siteNameId=siteName?.siteId===undefined?true:false
  const matchedSites = Userlist.filter((site) =>
    formFields.userName && Array.isArray(formFields.userName)
      ? formFields.userName.includes(site.userName)
      : false
  ).map((site) => site.userId);


  const combinedDataLoggerValue =
    String(data.combinedDataLogger) === "Yes" ? true : false;
  const multipleControllerValue =
    String(data.multipleController) === "Yes" ? true : false;

  const {
    energyGenBasedOn,
    combinedDataLogger,
    multipleController,
    ...filteredData
  } = data;
  if (!imagechange||data.siteImage===null) {
    const {siteImage,...restdata}=filteredData
    const payload: SiteUpdateDTO = {
      ...restdata,
      installationCapacity: String(data.installationCapacity),
      latitude: String(data.latitude),
      longitude: String(data.longitude),
      postalCode: String(data.postalCode),
      energyGenBasedOn:0,
      multipleController: multipleControllerValue,
      siteLocationUrl: "https://www.google.com/maps",
      timezoneId: Number(selectedTimezone?.timezoneId),
      energyCounter: "0",
      isAlertEmailActive: data.alertsEmailIdToggle,
      isSubscriptionEmailActive: data.subsEmailIdToggle,
      isMobileAlertActive: data.mobileNumberToggle,
      status: Number(statusdata?.value),
         customerId: Number(customerName?.customerId),
      createdBy: String(User),
      lastUpdatedBy: String(User),
      sectorTypeId: 1,
      listCombinedDataloggerSites: combinedDataLoggerValue
        ? combinedSiteIds
        : [],
      siteReference: "IN-ANUT-45",
      combinedDataLogger: combinedDataLoggerValue,
      sitedetailadditionalfield: [],
      userIds: matchedSites,
      siteTypeId: 1,
      combinedSites: siteName?.siteId,
    
    };
if (siteNameId) {
  delete payload.combinedSites;
}
data.siteImage === null &&
  deleteMutation.mutate(
    { siteId: data.siteId?.toString() || "", site: payload },
    {
      onSuccess: () => {
        //toast.success("site Image successfully!");
        setIsOpen(false);
        setImagechange(false);
        setFormFields(defaultValues);
      },
      onError: (error: any) => {
        toast.error(`Failed to update Site: ${error.message || error}`);
        setFormFields(defaultValues);
      },
    }
  );
    putMutation.mutate(
      { siteId: data.siteId?.toString() || "", site: payload },
      {
        onSuccess: () => {
          toast.success("Site updated successfully!");
          setIsOpen(false);
          setImagechange(false)
          setFormFields(defaultValues);
        },
        onError: (error: any) => {
          toast.error(`Failed to update Site: ${error.message || error}`);
          setFormFields(defaultValues);
        },
      }
    );
    return;
  }const file = data.siteImage;
  const reader = new FileReader();
  reader.onload = () => {
    const result = reader.result as string | null;
    const base64String = result ? result.split("base64,")[1] : null;

    if (!base64String) {
      toast.error("Error converting image to Base64");
      return;
    }

    const payload: SiteUpdateDTO = {
      ...filteredData,
      installationCapacity: String(data.installationCapacity),
      latitude: String(data.latitude),
      longitude: String(data.longitude),
      postalCode: String(data.postalCode),
      energyGenBasedOn:0,
      multipleController: multipleControllerValue,
      siteLocationUrl: "https://www.google.com/maps",
      timezoneId: Number(selectedTimezone?.timezoneId),
      energyCounter: "0",
      isAlertEmailActive: data.alertsEmailIdToggle,
      isSubscriptionEmailActive: data.subsEmailIdToggle,
      isMobileAlertActive: data.mobileNumberToggle,
      status: Number(statusdata?.value),
      customerId: Number(CutomerId),
      createdBy: String(User),
      lastUpdatedBy: String(User),
      listCombinedDataloggerSites: combinedDataLoggerValue
        ? combinedSiteIds
        : [],
      sectorTypeId: 1,
      siteReference: "IN-ANUT-45",
      combinedDataLogger: combinedDataLoggerValue,
      sitedetailadditionalfield: [],
      userIds: matchedSites,
      siteTypeId: 1,
      combinedSites: siteName?.siteId,
      siteImage: base64String,
    };
if (siteNameId) {
  delete payload.combinedSites;
}
    putMutation.mutate(
      { siteId: data.siteId?.toString() || "", site: payload },
      {
        onSuccess: () => {
          toast.success("Site updated successfully!");
          setIsOpen(false);
          setFormFields(defaultValues);
          setImagechange(false)
        },
        onError: (error: any) => {
          toast.error(`Failed to update Site: ${error.message || error}`);
          setFormFields(defaultValues);
        },
      }
    );
  };

  reader.onerror = () => {
    toast.error("Failed to read image file. Please try again.");
  };

  reader.readAsDataURL(file);
}


  const fields: Array<Field> = [
    {
      name: 'siteName',
      label: 'Site Name',
      type: 'text',
      placeholder: 'Site Name',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2  py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
   {
  name: 'customerName',
  label: 'Customer Name',
  type: 'select',
  placeholder: 'Customer Name',
  required: true,
  disabled: edit,
  onChange: (name: string, value: any) => {
    const customerId = customer.find(
      (c) => c.customerName === value
    )?.customerId;

    if (!customerId) return;

    setCustomerId(customerId);

    // Clear site-related fields when customer changes
    setFormFields((prev: any) => ({
      ...prev,
      [name]: value,
      siteNames: [],                   // clear selected sites
      listCombinedDataloggerSites: [], // clear ids
      combinedSites: "",
    }));
  },
  styles: {
    wrapper: 'flex flex-col gap-1',
    label: 'text-sm font-medium text-gray-500',
    input:
      'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
  },
},

    {
      name: 'alertsEmailId',
      label: ' Alarms Email Id',
      type: 'toggletext',
      placeholder: 'Support@eira.io',
      required: false,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },

    {
      name: 'subsEmailId',
      label: 'Subscription Alarms Email Id',
      type: 'toggletext',
      placeholder: 'Support@eira.io',
      required: false,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },

    {
      name: 'mobileNumber',
      label: 'Alarms Mobile Number',
      type: 'toggletext',
      placeholder: '+91 9876543210',
      required: false,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },

    {
      name: 'installationCapacity',
      label: ' Installation Capacity',
      type: 'number',
      placeholder: '3500',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield]',
      },
    },
    {
      name: 'units',
      label: 'Unit',
      type: 'select',
      placeholder: 'kWp',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },

    {
      name: 'latitude',
      label: 'Latitude',
      type: 'text',
      required: true,
      placeholder: '11.2356',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'longitude',
      label: 'Longitude',
      type: 'number',
      placeholder: '73.7805158',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield]',
      },
    },
    {
      name: 'timezoneName',
      label: 'Time Zone',
      type: 'select',
      placeholder: '(UTC+05:30)India',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'address',
      label: 'Address',
      type: 'text',
      placeholder: 'Ekkatuthangal',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'postalCode',
      label: 'Postal Code',
      type: 'text',
      placeholder: '600032',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },

    {
      name: 'country',
      label: 'Country',
      type: 'select',
      placeholder: 'India',
      required: true,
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
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'state',
      label: 'State',
      type: 'select',
      placeholder: 'Tamil nadu',
    //  required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'city',
      label: 'City',
      type: 'text',
      placeholder: 'Chennai',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'multipleController',
      label: 'Multiple Data Logger',
      type: 'select',
      placeholder: 'No',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },

   {
  name: 'combinedDataLogger',
  label: 'Combined Sites',
  type: 'select',
  placeholder: 'Select Combined sites',
  required: true,
  onChange: (name: string, value: any) => {
    setFormFields((prev: any) => ({
      ...prev,
      [name]: value,
      ...(value === 'Yes'
        ? {}
        : {
            listCombinedDataloggerSites: [],
            siteNames: [],
          }),
    }))
  },
  styles: {
    wrapper: 'flex flex-col gap-1',
    label: 'text-sm font-medium text-gray-500',
    input:
      'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
  },
},

// ✅ Conditionally show when "Combined Sites" = Yes
...(formFields?.combinedDataLogger === 'Yes'
  ? [
    {
  name: 'siteNames',
  label: 'Select Site Names',
  type: 'multiSelect',
  placeholder: 'Select sites',
  required: false,
  disabled: !formFields.customerName,   // 🔥 disable until customer is chosen
  onChange: (_: any, value: string[]) => {
    const selectedIds = combineddataloggersite
      .filter((site) => value.includes(site.siteName ?? ''))
      .map((site) => site.siteId)
      .filter(
        (id): id is number =>
          typeof id === 'number' && !Number.isNaN(id),
      );

    setFormFields((prev: any) => ({
      ...prev,
      siteNames: value,
      listCombinedDataloggerSites: selectedIds,
    }));
  },
  value: formFields.siteNames,
  styles: {
    wrapper: 'flex flex-col gap-1',
    label: 'text-sm font-medium text-gray-500',
    input:
      'w-full min-h-[100px] px-2 py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm placeholder:text-gray-400',
  },
},

    ]
  : []),

    {
      name: 'combinedSites',
      label: 'Combined Sensor',
      type: 'select',
      placeholder: 'Select sites',
      required: false,
      disabled: !formFields?.customerName,
      onChange: (_: any, value: string) => {
        setFormFields({ ...formFields, combinedSites: value })
      },
      value: formFields.combinedSites,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'userName',
      label: 'User Name',
      type: 'multiSelect',
      placeholder: 'User name',
      required: true,
      onChange: (_: any, value: string[]) => {
        console.log('Selected siteName values:', value)
        setFormFields({ ...formFields, userName: value })
      },
      value: formFields.userName,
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
    
   
    {
      name: 'siteImage',
      label: 'Plant Photo',
      type: 'file',
      placeholder: 'Upload Plant Photo',
      required: false,
      // FileUpload will emit a base64 string; store it and keep preview fallback
      onChange: async (name: string, value: any) => {
        setFormFields((prev: any) => ({
        
          ...prev,
          [name]: value ?? null,
        }))
          setImagechange(true)
      },
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    
  ]
console.log("FormFields:", formFields);
console.log("listCombinedDataloggerSites IDs:", formFields?.listCombinedDataloggerSites);
console.log("combineddataloggersite:", combineddataloggersite);

const options: Record<string, (string | number)[]> = {
  // ✅ Customer sorted
  customerName: customer
    .map((v) => v.customerName)
    .filter((name): name is string => Boolean(name))
    .sort((a, b) => a.localeCompare(b)),

  // ✅ Status sorted
  status: status
      .map((state) => state.label)
      .filter((label): label is string => Boolean(label)),


  // ✅ State sorted
  state: stateDropdown
    .map((state) => state.stateName)
    .filter((name): name is string => Boolean(name))
    .sort((a, b) => a.localeCompare(b)),

  combinedDataLogger: ['Yes', 'No'],

  multipleController: ['Yes', 'No'],

  // ✅ Unit sorted
  units: unitdata
    .map((unit) => unit.units)
    .filter((unit): unit is string => Boolean(unit))
    .sort((a, b) => a.localeCompare(b)),

  // ✅ Sector (sorted)
    sectorType: sectortype
      .map((vendor) => vendor.sectorName)
      .filter((name): name is string => Boolean(name)),

  // ✅ Site type sorted
 siteType: sitetype
      .map((type) => type.siteType)
      .filter((type): type is string => Boolean(type)),
      
  userName: Userlist
  .map((u) => u.userName)
  .filter((name): name is string => Boolean(name))
  .sort((a, b) => a.localeCompare(b)
    ),



  // ✅ Timezone sorted
  timezoneName: timezone
      .map((tz) => `(${tz.utcoffset}) ${tz.timezoneName}`)
      .filter((tz): tz is string => Boolean(tz)),


  // ✅ Country → India first then alphabetical
  country: countrytype
    .map((country) => country.countryName)
    .filter((name): name is string => Boolean(name))
    .sort((a, b) => {
      if (a === 'India') return -1;
      if (b === 'India') return 1;
      return a.localeCompare(b);
    }),

  // ✅ Combined Sensor sorted
  combinedSites: sitelist
    .map((site) => site.siteName)
    .filter((name): name is string => Boolean(name))
    .sort((a, b) => a.localeCompare(b)),

  // ✅ Site names for combined datalogger selection
  siteNames: combineddataloggersite
    .map((site) => site.siteName)
    .filter((name): name is string => Boolean(name))
    .sort((a, b) => a.localeCompare(b)),




};

  const formStyles = {
    label: 'text-mm font-bold text-black dark:text-[var(--foreground)]',
    container:
      'flex items-center justify-center min-h-screen p-4  max-w-screen-xl mx-auto bg-transparent dark:bg-transparent ',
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
    setCustomerId(row.customerId)
console.log("MOBILE FROM ROW:", row.mobileNumber);

    console.log('kmdsakd', row.siteId)
    console.log(maplist,"maplist");
    const matchedUsers = maplist
  .filter((user: any) =>
    user.sitemap?.some((site: any) => site.siteId === row.siteId)
  )
  .map((user: any) => user.userName);
  console.log(matchedUsers);
  
    
    if (option === 'Edit') {
      const defaultKeys = Object.keys(defaultValues)

      const datas = defaultKeys.reduce((acc: any, key) => {
        acc[key] = row[key] ?? (defaultValues as any)[key]
        return acc
      }, {})

      const selectedSector = sectortype.find(
        (v) => v.sectorName === row?.sectorName,
      )
      const selectedTimezone = timezone.find(
        (v) => v.timezoneName === row?.timezoneName,
      )
      const siteName = sitelist.find((v) => v.siteId === row?.combinedSites)
      const selectedSite = sitetype.find((v) => v.siteType === row?.siteType)
      const countryIdd = countrytype.find(
        (country) => country.countryName === datas.country,
      )?.countryId

      if (!countryIdd) return
      setCountryId(countryIdd)

      const value = {
        ...datas,
        customerName: datas.customerName,
        combinedSensors: row.combinedSensors || '',
        sectorType: selectedSector?.sectorName || '',
        timezoneName: selectedTimezone
          ? `(${selectedTimezone.utcoffset}) ${selectedTimezone.timezoneName}`
          : '',
        combinedSites: siteName?.siteName,
        siteType: selectedSite?.siteType || '',
        userName:matchedUsers,

        subsEmailIdToggle: row.isSubscriptionEmailActive,
        alertsEmailIdToggle: row.isAlertEmailActive,
        mobileNumberToggle: row.isMobileAlertActive,
        energyGenBasedOn:0,
        combinedDataLogger: row.combinedDataLogger === true ? 'Yes' : 'No',
        multipleController: row.multipleController === true ? 'Yes' : 'No',
        siteImage:row.siteImage,
        existingsiteImageUrl: row.siteImage || null, // image preview
        listCombinedDataloggerSites: row.listCombinedDataloggerSites || [],
        siteNames: [],
      }

      setFormFields(value)
      setIsOpen(true)
      setEdit(true)
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }

  const tabs: Array<Tab> = [
    { label: 'Total Site', value: 'total' },
    { label: 'Active Site', value: 'active' },
    { label: 'Inactive Site', value: 'inactive' },
  ]

   return (
    <div className="m-2.5">
      {isLoading || tableValue.length === 0 ? (   // 👈 Show loader until data arrives
        <div className="flex justify-center items-center h-[80vh]">
          <Loader />
        </div>
      ) : isError ? (
        toast.error('Failed to load site data!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          pageName="Site Configuration"
          functions={allFunctions}
          access={{
            hasCreateAccess: hasCreateAccess,
            hasUpdateAccess: hasUpdateAccess,
          }}
          tabsData={tabs}
          tablabel="Site"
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
              submitFunction={(data) =>
                edit ? onUpdate(data) : onSubmit(data)
              }
              onClose={handleClose}
              fields={fields}
              options={options}
              styles={formStyles}
              label={edit ? 'Update Site Details' : 'Create New Site'}
              buttonLabel={edit ? 'Update' : 'Submit'}
              footerNote="Note: You can enter multiple email addresses and mobile numbers by separating them with commas"
            />
          </Modal>
        </div>
      )}
    </div>
  )

}
