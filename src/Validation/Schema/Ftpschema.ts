import { z } from 'zod';

export const FtpPayloadSchema = z.object({
       siteId: z.number(),
  siteCode: z.string(),
  fileType: z.string(),
  modeOfTransfer: z.enum(["FTP"]), 
  fileFrequency: z.number(), 
  createdBy: z.number(),
  ftpFolder: z.string(),
});

export const FtpupdatePayloadSchema = z.object({
       siteId: z.number(),
  siteCode: z.string(),
  fileType: z.string(),
  script_Dir: z.string(),
  log_Dir: z.string(),
  config_Dir: z.string(),
  def_Directory: z.string(),
 modeOfDataTransfer: z.enum(["FTP"]), 
 modeOfTransfer: z.enum(["FTP"]).optional(),
  lastUpdatedBy: z.number(),
  fileFrequency: z.number(), 
  alarm_Dir: z.string(),
  cmd_Dir: z.string(),
  bin_Dir: z.string(),
  data_Dir: z.string(),
  def_Dir: z.string(),
  site_Configurationid: z.number(),
  ftpFolder: z.string(),
  cert_Dir: z.string(),
});

export const FtpSaveSchema = FtpPayloadSchema;
export const FtpUpdateSchema = FtpupdatePayloadSchema.partial();
export type FtpDTOType = z.infer<typeof FtpSaveSchema>;
export type FtpUpdateDTOType = z.infer<typeof FtpUpdateSchema>;
