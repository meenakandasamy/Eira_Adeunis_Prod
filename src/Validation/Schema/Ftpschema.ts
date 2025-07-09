import { z } from 'zod';

const FtpPayloadSchema = z.object({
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
  FtpLocationUrl: z.string().url(),
  FtpName: z.string(),
  state: z.string(),
  timezoneId: z.number(),
  energyCounter: z.string(),
  status: z.number(),
  customerId: z.number(),
  createdBy: z.string().optional(),
  lastUpdatedBy: z.string().optional(),
  sectorTypeId: z.number(),
  FtpReference: z.string(),
  combinedDataLogger: z.boolean(),
  Ftpdetailadditionalfield: z.array(z.any()), 
  FtpTypeId: z.number(),
   FtpId: z.number().optional(),
});

export const FtpSaveSchema = FtpPayloadSchema;
export const FtpUpdateSchema = FtpPayloadSchema.partial();
export type FtpDTOType = z.infer<typeof FtpSaveSchema>;
export type FtpUpdateDTOType = z.infer<typeof FtpUpdateSchema>;
