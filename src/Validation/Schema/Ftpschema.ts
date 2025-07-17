import { z } from 'zod';

const FtpPayloadSchema = z.object({
//   ftpuserName: z.string().optional(),
// ftphosturl: z.string().optional(),
// filepassword: z.string().optional(),
// siteName: z.string().optional(),
//   alarm_Dir: z.string(),
//   config_Dir: z.string(),
//   bin_Dir: z.string(),
//   cert_Dir: z.string(),
//   cmd_Dir: z.string(),
//   data_Dir: z.string(),
//   log_Dir: z.string(),
//   createdBy:z.number().optional(),
//   script_Dir: z.string(),
//   def_Dir: z.string(),
//   fileType: z.string().optional(),
//    fileFrequency: z.string().optional(),
//  lastUpdatedBy: z.number(),
//    siteId: z.number(),
//    ftpFolder: z.string(),
//  siteCode: z.string().optional(),
//   installationCapacity: z.number(),
//   site_Configurationid:z.string().optional(),
//   modeOfTransfer:z.string(),
//   status: z.number(), 

  createdBy:z.number().optional(),
   siteId: z.number(),
   ftpFolder: z.string(),
 siteCode: z.string().optional(),
   fileType: z.string().optional(),
   fileFrequency: z.string().optional(),
     modeOfTransfer:z.string(),
})



export const FtpSaveSchema = FtpPayloadSchema;
export const FtpUpdateSchema = FtpPayloadSchema.partial();
export type FtpDTOType = z.infer<typeof FtpSaveSchema>;
export type FtpUpdateDTOType = z.infer<typeof FtpUpdateSchema>;
