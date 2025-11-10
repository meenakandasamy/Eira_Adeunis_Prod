import { useState } from 'react'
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
      label: ' Alerts Email Id',
      defaultView: false,
      view: false,
      filterable: true,
    },
    {
      id: 'subsEmailId',
      label: ' Subscription Alerts Email Id',
      defaultView: false,
      view: false,
      filterable: true,
    },
    {
      id: 'mobileNumber',
      label: 'Mobile Number',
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
      label: 'Multiple DataLogger',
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
      view: false,
      filterable: true,
    },
    { id: 'action', label: 'Action', view: true, filterable: false },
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
  }

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState<boolean>(false)
  const [timezone, setTimezone] = useState<Array<any>>([])
  const [sectortype, setSectortype] = useState<Array<any>>([])
  const [countrytype, setCountrytype] = useState<Array<country>>([])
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

  const putMutation = useMutationFn(UpdateSiteById, SiteQuery.GET_ALL_SITE,SiteQuery.GET_ALL_SITEMAP)
  const postMutation = useMutationFn(AddNewSite, SiteQuery.GET_ALL_SITE,SiteQuery.GET_ALL_SITEMAP)

 function onSubmit(data: SiteDTO): void {
  if (data.mobileNumber && data.countryCode) {
    data.mobileNumber = `${data.countryCode}${data.mobileNumber}`;
  }

  const selectedSector = sectortype.find(
    (v) => v.sectorName === data.sectorType
  );
  const siteName = sitelist.find((v) => v.siteName === data.combinedSites);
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

  const energyGenBasedOnValue =
    String(data.energyGenBasedOn) === "Inverter" ? 1 : 2;
  const combinedDataLoggerValue =
    String(data.combinedDataLogger) === "yes" ? true : false;
  const multipleControllerValue =
    String(data.multipleController) === "yes" ? true : false;
  const statusdata = status.find((v) => v.label === String(data.status));

  const {
    energyGenBasedOn,
    combinedDataLogger,
    multipleController,
    siteId,
    alertsEmailIdToggle,
    subsEmailIdToggle,
    mobileNumberToggle,
    ...filteredData
  } = data;

  const file = data.siteImage;

  // 🟡 Case 1: No image selected → directly submit
  if (!imagechange) {
    const payload: SiteDTO = {
      ...filteredData,
      installationCapacity: String(data.installationCapacity),
      latitude: String(data.latitude),
      longitude: String(data.longitude),
      postalCode: String(data.postalCode),
      energyGenBasedOn: energyGenBasedOnValue,
      multipleController: multipleControllerValue,
      siteLocationUrl: "https://www.google.com/maps",
      timezoneId: Number(selectedTimezone?.timezoneId),
      energyCounter: "0",
      isAlertEmailActive: Boolean(data.alertsEmailIdToggle),
      isSubscriptionEmailActive: Boolean(data.subsEmailIdToggle),
      isMobileAlertActive: Boolean(data.mobileNumberToggle),
      status: Number(statusdata?.value),
      customerId: Number(CutomerId),
      createdBy: String(User),
      combinedSites: siteName?.siteId||1,
      sectorTypeId: selectedSector?.sectorTypeId || 1,
      siteReference: "IN-ANUT-45",
      combinedDataLogger: combinedDataLoggerValue,
      sitedetailadditionalfield: [],
      siteTypeId: selectedSite?.siteTypeId || 1,
      userIds: matchedSites,
    };

    console.log("Payload without image:", payload);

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

  // 🟢 Case 2: Image selected → convert to Base64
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
      energyGenBasedOn: energyGenBasedOnValue,
      multipleController: multipleControllerValue,
      siteLocationUrl: "https://www.google.com/maps",
      timezoneId: Number(selectedTimezone?.timezoneId),
      energyCounter: "0",
      isAlertEmailActive: Boolean(data.alertsEmailIdToggle),
      isSubscriptionEmailActive: Boolean(data.subsEmailIdToggle),
      isMobileAlertActive: Boolean(data.mobileNumberToggle),
      status: Number(statusdata?.value),
      customerId: Number(CutomerId),
      createdBy: String(User),
      combinedSites: siteName?.siteId||1,
      sectorTypeId: selectedSector?.sectorTypeId || 1,
      siteReference: "IN-ANUT-45",
      siteImage: base64String, // ✅ base64 image here
      combinedDataLogger: combinedDataLoggerValue,
      sitedetailadditionalfield: [],
      siteTypeId: selectedSite?.siteTypeId || 1,
      userIds: matchedSites,
    };

    console.log("Payload with Base64 image:", payload);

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
  const selectedTimezone = timezone.find(
    (v) => v.timezoneName === onlyTimezoneUpdate
  );

  const matchedSites = Userlist.filter((site) =>
    formFields.userName && Array.isArray(formFields.userName)
      ? formFields.userName.includes(site.userName)
      : false
  ).map((site) => site.userId);

  const siteName = sitelist.find((v) => v.siteName === data.combinedSites);

  const energyGenBasedOnValue =
    String(data.energyGenBasedOn) === "Inverter" ? 1 : 2;
  const combinedDataLoggerValue =
    String(data.combinedDataLogger) === "yes" ? true : false;
  const multipleControllerValue =
    String(data.multipleController) === "yes" ? true : false;

  const {
    energyGenBasedOn,
    combinedDataLogger,
    multipleController,
    ...filteredData
  } = data;

  

  // 🟡 Case 1: No new image selected → use existing image or empty
  if (!imagechange) {
    const {siteImage,...restdata}=filteredData
    const payload: SiteUpdateDTO = {
      ...restdata,
      installationCapacity: String(data.installationCapacity),
      latitude: String(data.latitude),
      longitude: String(data.longitude),
      postalCode: String(data.postalCode),
      energyGenBasedOn: energyGenBasedOnValue,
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
      combinedSites: siteName?.siteId||1,
      sectorTypeId: 1,
      siteReference: "IN-ANUT-45",
      combinedDataLogger: combinedDataLoggerValue,
      sitedetailadditionalfield: [],
      userIds: matchedSites,
      siteTypeId: 1,
    
    };

   putMutation.mutate(
  { siteId: data.siteId?.toString() || "", site: payload },
  {
    onSuccess: () => {
      toast.success("Site updated successfully!");

      // ✅ This instantly refreshes your table UI
      queryClient.invalidateQueries({ queryKey: ["siteList"] });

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

    return;
  }const file = data.siteImage;

  // 🟢 Case 2: New image selected → convert to Base64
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
      energyGenBasedOn: energyGenBasedOnValue,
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
      combinedSites: siteName?.siteId||1,
      sectorTypeId: 1,
      siteReference: "IN-ANUT-45",
      combinedDataLogger: combinedDataLoggerValue,
      sitedetailadditionalfield: [],
      userIds: matchedSites,
      siteTypeId: 1,
      siteImage: base64String, // ✅ Converted Base64 image
    };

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
      onChange: (name: string, value: any) => {
        const customerId = customer.find(
          (country) => country.customerName === value,
        )?.customerId
        console.log(customerId)

        if (!customerId) return
        setCustomerId(customerId)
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
      name: 'alertsEmailId',
      label: ' Alerts Email Id',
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
      label: 'Subscription Alerts Email Id',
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
      label: 'Mobile Number',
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
      label: 'Multiple DataLogger',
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
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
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
      onChange: async (name: string, value: any) => {c 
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
  const options: Record<string, (string | number)[]> = {
    energyGenBasedOn: ['Inverter', 'Energy Meter'],
    customerName: customer
      .map((v) => v.customerName)
      .filter((name): name is string => Boolean(name)),
    status: status
      .map((state) => state.label)
      .filter((label): label is string => Boolean(label)),
    state: stateDropdown
      .map((state) => state.stateName)
      .filter((name): name is string => Boolean(name)),
    combinedDataLogger: ['yes', 'No'],
    multipleController: ['yes', 'No'],
    units: unitdata
      .map((unit) => unit.units)
      .filter((unit): unit is string => Boolean(unit)),
    sectorType: sectortype
      .map((vendor) => vendor.sectorName)
      .filter((name): name is string => Boolean(name)),
    siteType: sitetype
      .map((type) => type.siteType)
      .filter((type): type is string => Boolean(type)),
    userName: Userlist.map((type) => type.userName).filter(
      (name): name is string => Boolean(name),
    ),
    timezoneName: timezone
      .map((tz) => `(${tz.utcoffset}) ${tz.timezoneName}`)
      .filter((tz): tz is string => Boolean(tz)),
    country: countrytype
      .map((country) => country.countryName)
      .filter((name): name is string => Boolean(name)),
    combinedSites: sitelist
      .map((site) => site.siteName)
      .filter((name): name is string => Boolean(name)),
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
  //   const formStyles = {
  //   pageName: 'Vendor',
  //   label: 'text-mm font-bold text-black dark:text-[var(--foreground)]',
  //   container:
  //     'flex items-center justify-center min-h-screen p-4 overflow-auto max-w-screen-xl mx-auto bg-transparent dark:bg-transparent ',
  //   form: 'w-[60%] max-h-[100vh] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] overflow-y-auto',
  //   submitButton:
  //     'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white dark:bg-[var(--primary)] dark:hover:bg-[var(--primary)] dark:text-[var(--primary-foreground)]',
  //   cancelButton:
  //     'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white dark:bg-[var(--destructive)] dark:hover:bg-red-500 dark:text-[var(--destructive-foreground)]',
  // };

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
        customerName: datas.customerName || row.customerName || '',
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
        energyGenBasedOn:
          row.energyGenBasedOn === '1' ? 'Inverter' : 'Energy Meter',
        combinedDataLogger: row.combinedDataLogger === true ? 'yes' : 'No',
        multipleController: row.multipleController === true ? 'yes' : 'No',
        siteImage:row.siteImage,
        existingsiteImageUrl: row.siteImage || null, // image preview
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
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load products!')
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
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
