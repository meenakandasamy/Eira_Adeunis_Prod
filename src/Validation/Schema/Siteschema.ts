import { z } from 'zod';

const SitePayloadSchema = z.object({
  address: z.string(),
  city: z.string(),
  country: z.string(),
  customerName: z.string(),
  alertsEmailId: z.string().nullable().optional(),
  subsEmailId: z.string().nullable().optional(),
  installationCapacity: z.union([z.string(), z.number()]),
  units: z.string(),
  latitude: z.string(),
  longitude: z.string(),
  postalCode: z.string(),
  energyGenBasedOn: z.number(),
  multipleController: z.boolean(),
  siteLocationUrl: z.string().nullable().optional(),
  siteName: z.string(),
  state: z.string(),
  timezoneId: z.number().optional(),
  energyCounter: z.string().optional(),
  status: z.number(),
  customerId: z.number(),
  createdBy: z.union([z.string(), z.number()]).optional(),
  lastUpdatedBy: z.union([z.string(), z.number()]).optional(),
  sectorTypeId: z.number().optional(),
  siteReference: z.string().optional(),
  combinedDataLogger: z.boolean(),
  sitedetailadditionalfield: z.array(z.any()), 
  siteTypeId: z.number(),
   siteId: z.number().optional(),
    sectorType: z.string().optional(),
  timezoneName:z. string(),
  siteType:z. string().optional(),
  //   alertsEmailId: z.string(),
  // subsEmailId: z.string(),
  mobileNumber: z.string(),
  isAlertEmailActive: z.boolean(),
  isSubscriptionEmailActive: z.boolean(),
  isMobileAlertActive: z.boolean(),
});

export const SiteSaveSchema = SitePayloadSchema;
export const SiteUpdateSchema = SitePayloadSchema.partial();
export type SiteDTOType = z.infer<typeof SiteSaveSchema>;
export type SiteUpdateDTOType = z.infer<typeof SiteUpdateSchema>;
