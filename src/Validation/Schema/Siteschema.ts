import { string, z } from 'zod';

const SitePayloadSchema = z.object({
  address: z.string(),
  city: z.string(),
  country: z.string(),
  installationCapacity: z.string(), // You can convert this to z.number().transform(String) if needed
  units: z.string(),
  latitude: z.string(),
  longitude: z.string(),
  postalCode: z.string(),
  energyGenBasedOn: z.number(),
  multipleController: z.boolean(),
  siteLocationUrl: z.string().url(),
  siteName: z.string(),
  state: z.string(),
  timezoneId: z.number(),
  energyCounter: z.string(),
  status: z.number(),
customerId: z.number().nullable().optional(),

  countryCode:z.string().optional(),
  createdBy: z.string().optional(),
  lastUpdatedBy: z.string().optional(),
  sectorTypeId: z.number(),
  siteReference: z.string(),
  combinedSites:z.any().optional(),
  combinedDataLogger: z.boolean()  ,
  sitedetailadditionalfield: z.array(z.any()), 
  siteTypeId: z.number(),
   siteId: z.number().optional(),
    sectorType: z.string().optional(),
  timezoneName:z. string(),
  siteType:z.string().optional(),
    alertsEmailId: z.string(),
  subsEmailId: z.string(),
  mobileNumber: z.string(),
  alertsEmailIdToggle:z.boolean().optional(),
  subsEmailIdToggle:z.boolean().optional(),
  mobileNumberToggle:z.boolean().optional(),
  isAlertEmailActive: z.boolean(),
  isSubscriptionEmailActive: z.boolean(),
  isMobileAlertActive: z.boolean(),
  // siteNames:z.array(z.string()).optional(),
  // userName:z.array(z.string()).optional(),
  userIds:z.array(z.number()),
  siteImage:z.string().optional().nullable(),
    listCombinedDataloggerSites: z.array(z.number()).optional(),

});

export const SiteSaveSchema = SitePayloadSchema;
export const SiteUpdateSchema = SitePayloadSchema.partial();
export type SiteDTOType = z.infer<typeof SiteSaveSchema>;
export type SiteUpdateDTOType = z.infer<typeof SiteUpdateSchema>;