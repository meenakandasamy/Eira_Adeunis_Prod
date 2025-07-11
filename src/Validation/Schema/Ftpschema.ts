import { z } from 'zod';

const FtpPayloadSchema = z.object({
  alarm_Dir: z.string(),
  config_Dir: z.string(),
  bin_Dir: z.string(),
  cert_Dir: z.string(),
  cmd_Dir: z.string(),
  data_Dir: z.string(),
  log_Dir: z.string(),
  script_Dir: z.string(),
  def_Dir: z.string(),
  // modeOfDataTransfer: z.string().optional(),
  fileType: z.string().optional(),
  fileFrequency: z.number(),
  lastUpdatedBy: z.number(),
  siteId: z.number(),
  // site_Configurationid: z.number().optional(),
  ftpFolder: z.string().nullable(),
  siteCode: z.string().optional(),
})

export const FtpSaveSchema = FtpPayloadSchema;
export const FtpUpdateSchema = FtpPayloadSchema.partial();
export type FtpDTOType = z.infer<typeof FtpSaveSchema>;
export type FtpUpdateDTOType = z.infer<typeof FtpUpdateSchema>;
