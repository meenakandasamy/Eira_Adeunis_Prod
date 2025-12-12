import { useState, useMemo } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { SiteUpdateDTO, SiteDTO } from '@/modal/siteDTO'
import { SubscriptionTable } from '../table/SubscriptionTable'
import { useQueryClient } from '@tanstack/react-query'
import type { JSX } from 'react/jsx-runtime'
import {
useMutationFn,
useQueriesFn,
useQueriesFnWithId,
} from '@/utils/common/queryUtils'
import { subscription } from '@/integrations/Services/subscription'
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
    stateType?: string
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
    siteNames: '',
    alertsEmailIdToggle: false,
    subsEmailIdToggle: false,
    mobileNumberToggle: false,
    status: 'Active',
    userName: [], // Add userName as empty array for multiselect
    combinedSites: '', // Add combinedSites as empty array for multiselect
  }

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [isReplaceOpen, setIsReplaceOpen] = useState(false)
  const [replaceRowData, setReplaceRowData] = useState<any>(null)
  const [subscriptionRows, setSubscriptionRows] = useState<Row[]>([])
  const [isSubscriptionLoading, setIsSubscriptionLoading] = useState(false)
  const [isSubscriptionSaving, setIsSubscriptionSaving] = useState(false)
  const [isSubscriptionEdit, setIsSubscriptionEdit] = useState(false)
  const [editingSubscriptionId, setEditingSubscriptionId] = useState<number | null>(null)
 

  console.log(formFields);
  
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState<boolean>(false)
  const [timezone, setTimezone] = useState<Array<any>>([])
  const [sectortype, setSectortype] = useState<Array<any>>([])
  const [countrytype, setCountrytype] = useState<Array<country>>([])
  const [sitetype, setSitetype] = useState<Array<any>>([])
  const [stateDropdown, setStateDropdown] = useState<State[]>([])
  const [CountryId, setCountryId] = useState<number>(0)
  const [customerId, setCustomerId] = useState<number>(session.userTypeName==='OEM'?0:Number(session.customerId))
  const [unitdata, setUnits] = useState<Array<units>>([])
  const [status, setStatus] = useState<Array<status>>([])
  const [customer, setCustomer] = useState<Array<customer>>([])
  const [sitelist, setSitelist] = useState<Array<site>>([])
  const [Userlist, setUserlist] = useState<Array<any>>([])
  const [maplist, setMaplist] = useState<any[]>([])
    const [apicall, setisApicall] = useState<boolean>(false)

  const [imagechange, setImagechange] = useState<boolean>(false)
  const queryClient = useQueryClient()
  const [Istableloading, setIstableloading] = useState<boolean>(true)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const state = [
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
  ]
  useQueriesFn(state)
  const { isLoading, isError } = useQueriesFnWithId([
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
      api:session.userTypeName==='OEM'?FetchSitebycompanyId:FetchAllSites,
      setState: (data: Array<Row>) => {
        setIstableloading(true)
        const modified = data.map((item) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
        }))
        setTableValue(modified)
        setIstableloading(false)
      },
      id:session.userTypeName==='OEM'? session.companyId:session.customerId,
    },
  ])

  const putMutation = useMutationFn(
    UpdateSiteById,
    SiteQuery.GET_ALL_SITE,
    SiteQuery.GET_ALL_SITEMAP,
  )
  const deleteMutation = useMutationFn(
    DeleteSiteImage,
    SiteQuery.GET_ALL_SITE,
    SiteQuery.GET_ALL_SITEMAP,
  )
  const postMutation = useMutationFn(
    AddNewSite,
    SiteQuery.GET_ALL_SITE,
    SiteQuery.GET_ALL_SITEMAP,
  )

  // Fields for the subscription replace form
  const subscriptionFields = [
    {
      name: 'siteName',
      label: 'Site Name',
      type: 'text',
      placeholder: 'Site Name',
      required: true,
      disabled: true,
    },
    {
      name: 'plan',
      label: 'Plan',
      type: 'select',
      required: true,
    },
    {
      name: 'poNumber',
      label: 'PO Number',
      type: 'text',
      placeholder: 'Enter PO Number',
      required: true,
    },
    {
      name: 'fromDate',
      label: 'From Date',
      type: 'date',
      required: true,
    },
    {
      name: 'toDate',
      label: 'To Date',
      type: 'date',
      required: true,
    },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      required: true,
    },
  ]
//   const subscriptionRows = [
//   {
//     plan: "Gold",
//     poNumber: "PO12345",
//     fromDate: "2025-01-01",
//     toDate: "2025-12-31",
//     status: "Active",
//   },
//   // ...more rows
// ];
const replaceTableHeadCells: HeadCell[] = [
  {
    id: "plan",
    label: "Plan",
    defaultView: true,
    view: true,
    filterable: true,
  },
  {
    id: "poNumber",
    label: "PO Number",
    defaultView: true,
    view: true,
    filterable: true,
  },
  {
    id: "fromDate",
    label: "From Date",
    defaultView: true,
    view: true,
    filterable: true,
  },
  {
    id: "toDate",
    label: "To Date",
    defaultView: true,
    view: true,
    filterable: true,
  },
  {
    id: "status",
    label: "Status",
    defaultView: true,
    view: true,
    filterable: true,
  },
  {
    id: "action",
    label: "Action",
    defaultView: true,
    view: true,
    filterable: false,
  },
];
const replaceTableData: any[] = [];

  const replaceDefaultValues = {
    siteName: '',
    plan: '',
    poNumber: '',
    fromDate: '',
    toDate: '',
    status: 'Active',
  }
 const [replaceFormValues, setReplaceFormValues] =
    useState<Record<string, any>>(replaceDefaultValues)
const replaceFormOptions = {
  plan: [1, 2, 5],
  status: ["Active", "Inactive"],
};

  const resetSubscriptionForm = () => {
    setReplaceFormValues(replaceDefaultValues)
    setIsSubscriptionEdit(false)
    setEditingSubscriptionId(null)
  }

  const fetchSubscriptionsForSite = async (siteId?: number) => {
    if (!siteId) {
      toast.error('Site Id not found for this site')
      setSubscriptionRows([])
      return
    }

    setIsSubscriptionLoading(true)
    try {
      const response = await subscription.FetchAllSubscriptions(Number(siteId))

      const mappedRows = response.map((item: any) => ({
        plan: item.subscriptionPlan,
        poNumber: item.poNumber,
        fromDate: item.PoFromDate,
        toDate: item.PoToDate,
        status: item.status === 1 ? 'Active' : 'Inactive',
        subscriptionId: item.subscriptionId,
      }))

      setSubscriptionRows(mappedRows)
    } catch (error) {
      console.error('Failed to load subscriptions', error)
      toast.error('Failed to load subscriptions for this site')
      setSubscriptionRows([])
    } finally {
      setIsSubscriptionLoading(false)
    }
  }

  const handleSubscriptionSubmit = async (formData: any) => {
    const siteId = replaceRowData?.siteId
    if (!siteId) {
      toast.error('Site Id not found for this site')
      return
    }

    const payload = {
      Subscription: {
        siteId: Number(siteId),
        emailId: replaceRowData?.subsEmailId || '',
        subscriptionId: isSubscriptionEdit && editingSubscriptionId ? editingSubscriptionId : 0,
        poNumber: formData.poNumber,
        PoFromDate: formData.fromDate,
        PoToDate: formData.toDate,
        subscriptionPlan: String(formData.plan),
        createdBy: String(User),
        status: formData.status === 'Active' ? 1 : 0,
      },
    }

    setIsSubscriptionSaving(true)
    try {
      if (isSubscriptionEdit && editingSubscriptionId) {
        await subscription.UpdateSubscription({
          subscriptionId: editingSubscriptionId,
          Subscription: payload.Subscription,
        })
        toast.success('Subscription updated successfully')
      } else {
        await subscription.SaveSubscription(payload)
        toast.success('Subscription added successfully')
      }

      await fetchSubscriptionsForSite(siteId)
      resetSubscriptionForm()
    } catch (error) {
      toast.error('Failed to save subscription')
      console.error('Subscription save error', error)
    } finally {
      setIsSubscriptionSaving(false)
    }
  }






  // const handleFindReplace = (row: any) => {
  //   setReplaceRowData(row)
  //   setReplaceFormValues({
  //     ...replaceDefaultValues,
  //     siteName: row?.siteName || '',
  //     status: row?.status || 'Active',
  //   })
  //   setIsReplaceOpen(true)
  // }

  function onSubmit(data: SiteDTO): void {
        setisApicall(true)

    console.log(data);
    
    if (data.mobileNumber && data.countryCode) {
      data.mobileNumber = `${data.countryCode}${data.mobileNumber}`
    }
  
    let siteName = undefined;
if (data.combinedSites && data.combinedSites.length > 0) {
  siteName = sitelist.find(
    (v) => v.siteName === data.combinedSites
  );
}
    const customerName = customer.find(
      (v) => v.customerName === data.customerName,
    )?.customerId||session.customerId
    console.log(customerName);
    
    let sites: number[] = [];
    if (data.siteNames && data.siteNames.length > 0) {
  sites = data.siteNames
    .map((v) => Number(v.split('--')[1]))
   
}
    const siteNameId = siteName?.siteId === undefined ? true : false
  
    const onlyTimezone = data.timezoneName.split(')')[1]?.trim()
    const selectedTimezone = timezone.find(
      (v) => v.timezoneName === onlyTimezone,
    )
    const ids = data.userName.map((v) => Number(v.split('--')[1]))
    const selectedSite = sitetype.find((v) => v.siteType === data.siteType)
    const combinedDataLoggerValue =
      String(data.combinedDataLogger) === 'Yes' ? true : false
    const multipleControllerValue =
      String(data.multipleController) === 'Yes' ? true : false
    const statusdata = status.find((v) => v.label === String(data.status))
    const {
      combinedDataLogger,
      multipleController,
      siteId,
      alertsEmailIdToggle,
      subsEmailIdToggle,
      mobileNumberToggle,
      ...filteredData
    } = data

    const file = data.siteImage
    if (!imagechange||data.siteImage === null) {
      const payload: SiteDTO = {
        ...filteredData,
        installationCapacity: String(data.installationCapacity),
        latitude: String(data.latitude),
        longitude: String(data.longitude),
        postalCode: String(data.postalCode),
        energyGenBasedOn: 0,
        multipleController: multipleControllerValue,
        siteLocationUrl: 'https://www.google.com/maps',
        timezoneId: Number(selectedTimezone?.timezoneId),
        energyCounter: '0',
        isAlertEmailActive: Boolean(data.alertsEmailIdToggle),
        isSubscriptionEmailActive: Boolean(data.subsEmailIdToggle),
        isMobileAlertActive: Boolean(data.mobileNumberToggle),
        status: Number(statusdata?.value),
        customerId: Number(customerName),
        createdBy: String(User),
        sectorTypeId: 1,
        listCombinedDataloggerSites: combinedDataLoggerValue ? sites : [],
        siteReference: 'IN-ANUT-45',
        combinedDataLogger: combinedDataLoggerValue,
        sitedetailadditionalfield: [],
        siteTypeId: selectedSite?.siteTypeId || 1,
        userIds: ids,
        combinedSites: siteName?.siteId,
      }

      if (siteNameId) {
        delete payload.combinedSites
      }
      postMutation.mutate(
        { Site: payload },
        {
          onSuccess: () => {
            toast.success('Site added successfully!')
            setIsOpen(false)
            setImagechange(false)
            setFormFields(defaultValues)
                  setStateDropdown([])
                              setisApicall(false)

          },
          onError: (error: any) => {
                        setisApicall(false)

              setIsOpen(true)
            const message = error?.response?.data?.statusDescription
            if (message?.includes('unique_customer_site')) {
              toast.error('Site Name already exists for this customer')
            } else {
              toast.error(message)
            }
          },
        },
      )
      return
    }
    const reader = new FileReader()

    reader.onload = () => {
      const result = reader.result as string | null
      const base64String = result ? result.split('base64,')[1] : null

      if (!base64String) {
        toast.error('Error converting image to Base64')
        return
      }

      const payload: SiteDTO = {
        ...filteredData,
        installationCapacity: String(data.installationCapacity),
        latitude: String(data.latitude),
        longitude: String(data.longitude),
        postalCode: String(data.postalCode),
        energyGenBasedOn: 0,
        multipleController: multipleControllerValue,
        listCombinedDataloggerSites: combinedDataLoggerValue ? sites : [],
        siteLocationUrl: 'https://www.google.com/maps',
        timezoneId: Number(selectedTimezone?.timezoneId),
        energyCounter: '0',

        customerId:Number(customerName),
        isAlertEmailActive: Boolean(data.alertsEmailIdToggle),
        isSubscriptionEmailActive: Boolean(data.subsEmailIdToggle),
        isMobileAlertActive: Boolean(data.mobileNumberToggle),
        status: Number(statusdata?.value),
        createdBy: String(User),
        sectorTypeId: 1,
        siteReference: 'IN-ANUT-45',
        siteImage: base64String,
        combinedDataLogger: combinedDataLoggerValue,
        sitedetailadditionalfield: [],
        siteTypeId: selectedSite?.siteTypeId || 1,
        userIds: ids,
      }
      if (siteNameId) {
        delete payload.combinedSites
      }
      postMutation.mutate(
        { Site: payload },
        {
          onSuccess: () => {
            toast.success('Site added successfully!')
            setIsOpen(false)
            setImagechange(false)
                  setCountryId(null)
            setFormFields(defaultValues)
          },
          onError: (error: any) => {
              setIsOpen(true)
            const message = error?.response?.data?.statusDescription
            if (message?.includes('unique_customer_site')) {
              toast.error('Site Name already exists for this customer')
            } else {
              toast.error(message)
            }
            setIsOpen(true)
          },
        },
      )
    }

    reader.onerror = () => {
      toast.error('Failed to read file. Please try again.')
    }

    reader.readAsDataURL(file)
  }

  function onUpdate(data: SiteUpdateDTO): void {
        setisApicall(true)
    const statusdata = status.find((v) => v.label === String(data.status))
    const onlyTimezoneUpdate = String(data.timezoneName || '')
      .split(')')[1]
      ?.trim()
    
        let idss: number[] = [];
    if (data.siteNames && data.siteNames.length > 0) {
  idss = data.siteNames
    .map((v) => Number(v.split('--')[1]))
   
}
    const selectedTimezone = timezone.find(
      (v) => v.timezoneName === onlyTimezoneUpdate,
    )
    const customerName = customer.find(
      (v) => v.customerName === data.customerName,
    )
  let siteName = undefined;
if (data.combinedSites && data.combinedSites.length > 0) {
  siteName = sitelist.find(
    (v) => v.siteName === data.combinedSites
  );
}
    const siteNameId = siteName?.siteId === undefined ? true : false
    const ids = data.userName.map((v) => Number(v.split('--')[1]))
    const combinedDataLoggerValue =
      String(data.combinedDataLogger) === 'Yes' ? true : false
    const multipleControllerValue =
      String(data.multipleController) === 'Yes' ? true : false
    const {
      energyGenBasedOn,
      combinedDataLogger,
      multipleController,
      ...filteredData
    } = data
    if (!imagechange || data.siteImage === null) {
      const { siteImage, ...restdata } = filteredData
      const payload: SiteUpdateDTO = {
        ...restdata,
        installationCapacity: String(data.installationCapacity),
        latitude: String(data.latitude),
        longitude: String(data.longitude),
        postalCode: String(data.postalCode),
        energyGenBasedOn: 0,
        multipleController: multipleControllerValue,
        siteLocationUrl: 'https://www.google.com/maps',
        timezoneId: Number(selectedTimezone?.timezoneId),
        energyCounter: '0',
        isAlertEmailActive: data.alertsEmailIdToggle,
        isSubscriptionEmailActive: data.subsEmailIdToggle,
        isMobileAlertActive: data.mobileNumberToggle,
        status: Number(statusdata?.value),
        customerId: Number(customerName?.customerId),
        createdBy: String(User),
        lastUpdatedBy: String(User),
        sectorTypeId: 1,
        listCombinedDataloggerSites: combinedDataLoggerValue ? idss : [],
        siteReference: 'IN-ANUT-45',
        combinedDataLogger: combinedDataLoggerValue,
        sitedetailadditionalfield: [],
        userIds: ids,
        siteTypeId: 1,
        combinedSites: siteName?.siteId,
      }
      if (siteNameId) {
        delete payload.combinedSites
      }
      data.siteImage === null &&
        deleteMutation.mutate(
          { siteId: data.siteId?.toString() || '', site: payload },
        
        )
      putMutation.mutate(
        { siteId: data.siteId?.toString() || '', site: payload },
        {
          onSuccess: () => {
            toast.success('Site updated successfully!')
            setIsOpen(false)
            setImagechange(false)
               setStateDropdown([])
            setFormFields(defaultValues)
                      setisApicall(false)
          },
          onError: (error: any) => {
                        setisApicall(false)
            setIsOpen(true)
            const message = error?.response?.data?.statusDescription
            if (message?.includes('unique_customer_site')) {
              toast.error('Site Name already exists for this customer')
            } else {
              toast.error(message)
            }
          },
        },
      )
      return
    }
    const file = data.siteImage
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string | null
      const base64String = result ? result.split('base64,')[1] : null

      if (!base64String) {
        toast.error('Error converting image to Base64')
        return
      }

      const payload: SiteUpdateDTO = {
        ...filteredData,
        installationCapacity: String(data.installationCapacity),
        latitude: String(data.latitude),
        longitude: String(data.longitude),
        postalCode: String(data.postalCode),
        energyGenBasedOn: 0,
        multipleController: multipleControllerValue,
        siteLocationUrl: 'https://www.google.com/maps',
        timezoneId: Number(selectedTimezone?.timezoneId),
        energyCounter: '0',
        isAlertEmailActive: data.alertsEmailIdToggle,
        isSubscriptionEmailActive: data.subsEmailIdToggle,
        isMobileAlertActive: data.mobileNumberToggle,
        status: Number(statusdata?.value),
        customerId: Number(CutomerId),
        createdBy: String(User),
        lastUpdatedBy: String(User),
        listCombinedDataloggerSites: combinedDataLoggerValue ? idss : [],
        sectorTypeId: 1,
        siteReference: 'IN-ANUT-45',
        combinedDataLogger: combinedDataLoggerValue,
        sitedetailadditionalfield: [],
        userIds: ids,
        siteTypeId: 1,
        combinedSites: siteName?.siteId,
        siteImage: base64String,
      }
      if (siteNameId) {
        delete payload.combinedSites
      }
      putMutation.mutate(
        { siteId: data.siteId?.toString() || '', site: payload },
        {
          onSuccess: () => {
            toast.success('Site updated successfully!')
            setIsOpen(false)
            setFormFields(defaultValues)
            setImagechange(false)
                   setStateDropdown([])
          },
          onError: (error: any) => {
            // setFormFields(defaultValues)
            const message = error?.response?.data?.statusDescription
            if (message?.includes('unique_customer_site')) {
              toast.error('Site Name already exists for this customer')
               setIsOpen(true)
            } else {
              toast.error(message)
            }
          },
        },
      )
    }

    reader.onerror = () => {
      toast.error('Failed to read image file. Please try again.')
    }

    reader.readAsDataURL(file)
  }

  // Helper function to get India timezone label
  const getIndiaTimezoneLabel = () => {
    if (!timezone || timezone.length === 0) return ''
    const indiaTimezone = timezone.find((tz) => 
      tz.timezoneName?.toLowerCase().includes('india') || 
      tz.timezoneName?.toLowerCase() === 'india'
    )
    return indiaTimezone ? `(${indiaTimezone.utcoffset}) ${indiaTimezone.timezoneName}` : ''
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
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
   ...(session.userTypeName === "OEM"
    ? [
        {
          name: 'customerName',
          label: 'Customer Name',
          type: 'select',
          placeholder: 'Customer Name',
          required: true,
          disabled: edit,
          onChange: (name: string, value: any) => {
            const customerId = customer.find(
              (country) => country.customerName === value,
            )?.customerId;
            if (!customerId) return;

            setCustomerId(customerId);
            setFormFields((prev: any) => ({
              ...prev,
              combinedSites: '',
              [name]: value,
            }));
          },
          styles: {
            wrapper: 'flex flex-col gap-1',
            label: 'text-sm font-medium text-gray-500',
            input:
              'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
          },
        },
      ]
    : []),
    {
      name: 'alertsEmailId',
      label: ' Alarms Email Id',
      type: 'toggletext',
      placeholder: 'contact1@mail.com, contact2@...',
      required: false,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

    {
      name: 'subsEmailId',
      label: 'Subscription Alarms Email Id',
      type: 'toggletext',
      placeholder: 'contact1@mail.com, contact2@...',
      required: false,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

    {
      name: 'mobileNumber',
      label: 'Alarms Mobile Number',
      type: 'toggletext',
      placeholder: '+91 987654321, +33 123456789',
      required: false,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

    {
      name: 'latitude',
      label: 'Latitude',
      type: 'text',
      required: true,
      isPlaceholder:true,
      placeholder: '45.16239',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'longitude',
      label: 'Longitude',
      type: 'text',
         isPlaceholder:true,
      placeholder: ' 5.52251',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'timezoneName',
      label: 'Time Zone',
      type: 'select',
      placeholder: '(UTC+05:30)India',
      required: true,
      scrollToValue: getIndiaTimezoneLabel(),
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
      placeholder: 'Ekkatuthangal',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
      placeholder: 'Tamil nadu',
      //  required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
        ...(formFields?.combinedDataLogger === 'Yes'
      ? [
          {
            name: 'siteNames',
            label: 'Select Site Names',
            type: 'multiSelect',
            placeholder: 'Select sites',
            required: false,
            disabled: !formFields.customerName,
            onChange: (_: any, value: string[]) => {
              setFormFields({ ...formFields, siteNames: value })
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
      disabled: session.userTypeName==='OEM'?!formFields?.customerName:false,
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
          disabled:!edit,
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
       ...(session.userTypeName === "OEM"&&formFields?.combinedDataLogger === 'Yes'
    ? [
        {
          name: 'status',
          label: 'status',
          type: 'elect',
          placeholder: 'Customer Name',
          required: true,
          disabled: edit,
          onChange: (name: string, value: any) => {
            const customerId = customer.find(
              (country) => country.customerName === value,
            )?.customerId;
            if (!customerId) return;

            setCustomerId(customerId);
            setFormFields((prev: any) => ({
              ...prev,
              combinedSites: '',
              [name]: value,
            }));
          },
          styles: {
            wrapper: 'flex flex-col gap-1',
            label: 'text-sm font-medium text-gray-500',
            input:
              'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
          },
        },
      ]
    : []),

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
          [name]: value ,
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
const subscriptionHeadCells: Array<HeadCell> = [
 
  {
    id: "poNumber",
    label: "PO Number",
    defaultView: true,
    view: true,
    filterable: true,
  },
  {
    id: "startDate",
    label: "Start Date",
    defaultView: true,
    view: true,
    filterable: true,
  },
  {
    id: "endDate",
    label: "End Date",
    defaultView: true,
    view: true,
    filterable: true,
  },
  {
    id: "amount",
    label: "Amount",
    defaultView: true,
    view: true,
    filterable: true,
  },
  {
    id: "frequency",
    label: "Billing Frequency",
    defaultView: true,
    view: true,
    filterable: true,
  },
  {
    id: "status",
    label: "Status",
    defaultView: true,
    view: true,
    filterable: true,
  },
];

  const options: Record<string, (string | number)[]> = {
    // ✅ Customer sorted
    customerName: customer
      .map((v) => v.customerName)
      .filter((name): name is string => Boolean(name))
      .sort((a, b) => a.localeCompare(b)),
    siteNames: sitelist
      .map((site) => site.siteName + '--' + site.siteId)
      .filter((name): name is string => Boolean(name))
      .sort((a, b) => a.localeCompare(b)),
    status: status
      .map((state) => state.label)
      .filter((label): label is string => Boolean(label)),
    state: stateDropdown
      .filter((state) => state.stateType === 'state')
      .map((state) => state.stateName)
      .filter((name): name is string => Boolean(name))
      .sort((a, b) => a.localeCompare(b)),

    combinedDataLogger: ['Yes', 'No'],
    multipleController: ['Yes', 'No'],
    units: unitdata
      .map((unit) => unit.units)
      .filter((unit): unit is string => Boolean(unit))
      .sort((a, b) => a.localeCompare(b)),

    sectorType: sectortype
      .map((vendor) => vendor.sectorName)
      .filter((name): name is string => Boolean(name)),
    siteType: sitetype
      .map((type) => type.siteType)
      .filter((type): type is string => Boolean(type)),

    userName: Userlist.map((u) => u.userName + '--' + u.userId)
      .filter((name): name is string => Boolean(name))
      .sort((a, b) => a.localeCompare(b)),
  timezoneName: timezone
  .map((tz) => {
    const label = `(${tz.utcoffset}) ${tz.timezoneName}`;

    // Extract UTC offset in minutes → used for numeric sorting
    const match = tz.utcoffset?.match(/UTC([+-]\d{2}):(\d{2})/);
    let offsetMinutes = 0;

    if (match) {
      const hours = parseInt(match[1]);
      const minutes = parseInt(match[2]);
      offsetMinutes = hours * 60 + minutes;
    }

    return {
      label,
      sortKey: tz.timezoneName ?? '',
      offset: offsetMinutes,
      // Only true if offset is +330 mins AND name is exactly "India"
      isIndia:
        offsetMinutes === 330 &&
        tz.timezoneName?.trim().toLowerCase() === 'india',
    };
  })
  .filter((tz) => Boolean(tz.label?.trim()) && Boolean(tz.sortKey?.trim()))
  .sort((a, b) => {
    // 1️⃣ Only push (UTC+05:30) India to the top
    if (a.isIndia && !b.isIndia) return -1;
    if (!a.isIndia && b.isIndia) return 1;

    // 2️⃣ Sort by UTC offset
    if (a.offset !== b.offset) {
      return a.offset - b.offset;
    }

    // 3️⃣ Same offset → alphabetical
    return a.sortKey.localeCompare(b.sortKey);
  })
  .map((tz) => tz.label),


    country: countrytype
      .map((country) => country.countryName)
      .filter((name): name is string => Boolean(name))
      .sort((a, b) => {
        if (a === 'India') return -1
        if (b === 'India') return 1
        return a.localeCompare(b)
      }),

    // ✅ Combined Sensor sorted
    combinedSites: sitelist
      .map((site) => site.siteName)
      .filter((name): name is string => Boolean(name))
      .sort((a, b) => a.localeCompare(b)),
  }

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
          setCountryId(null)
  }

  function handleOptionClick(option: string, row: any) {
    setCustomerId(row.customerId)
    const matchedUsers = maplist
      .filter((user: any) =>
        user.sitemap?.some((site: any) => site.siteId === row.siteId),
      )
      .map((user: any) => user.userName+'--'+user.userId)

const matchedSiteNames =
  (sitelist || [])
    .filter((site) =>
      Array.isArray(row?.listCombinedDataloggerSites) &&
      row.listCombinedDataloggerSites.includes(site.siteId)
    )
    .map((site) => `${site.siteName}--${site.siteId}`) || [];
    if (option === 'FindReplace') {
      fetchSubscriptionsForSite(row?.siteId)
      setReplaceRowData(row)
      resetSubscriptionForm()
      setReplaceFormValues({
        ...replaceDefaultValues,
        siteName: row?.siteName || '',
        status: row?.status || 'Active',
      })
      setIsReplaceOpen(true)
      return // prevent running Edit logic
    }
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
        siteNames: matchedSiteNames,
        customerName: datas.customerName,
        combinedSensors: row.combinedSensors,
        sectorType: selectedSector?.sectorName,
        timezoneName: selectedTimezone
          ? `(${selectedTimezone.utcoffset}) ${selectedTimezone.timezoneName}`
          : '',
        combinedSites: siteName?.siteName,
        siteType: selectedSite?.siteType,
        userName: matchedUsers || [],

        subsEmailIdToggle: row.isSubscriptionEmailActive,
        alertsEmailIdToggle: row.isAlertEmailActive,
        mobileNumberToggle: row.isMobileAlertActive,
        energyGenBasedOn: 0,
        combinedDataLogger: row.combinedDataLogger === true ? 'Yes' : 'No',
        multipleController: row.multipleController === true ? 'Yes' : 'No',
        siteImage: row.siteImage,
        existingsiteImageUrl: row.siteImage || null,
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
      {Istableloading ? (
         <div className="flex justify-center items-center h-[80vh]">
          <Loader />
        </div>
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
                             isapicall={apicall}
              label={edit ? 'Update Site Details' : 'Create New Site'}
  buttonLabel={
  edit
    ? (apicall ? 'Updating...' : 'Update')
    : (apicall ? 'Submitting...' : 'Submit')
}              //  footerNote=" Note:You can enter multiple email addresses and mobile numbers by separating them with commas"
            />
          </Modal>
        </div>
      )}
   {isReplaceOpen && (
  <div className="fixed inset-0 flex items-center justify-center z-50">
    <Modal open={isReplaceOpen} onClose={() => setIsReplaceOpen(false)}>
      
      {/* MODAL CONTAINER */}
      <div className="
        absolute left-1/2 top-1/2 
        w-[95%] max-w-6xl max-h-[90vh]
        -translate-x-1/2 -translate-y-1/2
        bg-white dark:bg-gray-900
        rounded-xl p-8 overflow-y-auto
      ">

        {/* FULL WIDTH FORM WRAPPER */}
        <div className="w-full">
          <CustomForm
            initialValues={replaceFormValues}
            submitFunction={(data) => handleSubscriptionSubmit(data)}
            onClose={() => {
              resetSubscriptionForm()
              setIsReplaceOpen(false)
            }}
            fields={subscriptionFields}
            options={replaceFormOptions}
            styles={{
              ...formStyles,

              container: "w-full max-w-full !mx-0",
              formWrapper: "w-full max-w-full !mx-0",
              form: "w-full",
            }}
            label={isSubscriptionEdit ? "Update Subscription" : "Add New Subscription"}
            buttonLabel={
              isSubscriptionSaving
                ? isSubscriptionEdit
                  ? "Updating..."
                  : "Submitting..."
                : isSubscriptionEdit
                ? "Update"
                : "Submit"
            }
          />
        </div>

    {isSubscriptionLoading ? (
      <div className="flex items-center justify-center py-6">
        <Loader />
      </div>
    ) : (
      <SubscriptionTable
        headcells={[
          { id: "plan", label: "Plan", view: true },
          { id: "poNumber", label: "PO Number", view: true },
          { id: "fromDate", label: "From Date", view: true },
          { id: "toDate", label: "To Date", view: true },
          { id: "status", label: "Status", view: true },
          { id: "action", label: "Action", view: true },
        ]}
        rows={subscriptionRows}
        onEdit={(row) => {
          setIsSubscriptionEdit(true)
          setEditingSubscriptionId(row.subscriptionId as number)
          setReplaceFormValues({
            ...replaceDefaultValues,
            siteName: replaceRowData?.siteName || '',
            plan: row.plan,
            poNumber: row.poNumber,
            fromDate: row.fromDate,
            toDate: row.toDate,
            status: row.status,
          })
        }}
      />
    )}

      </div>
    </Modal>
  </div>
)}



    </div>
  )
}
