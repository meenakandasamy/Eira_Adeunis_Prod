import { z } from 'zod';

export const FtpPayloadSchema = z.object({
  alarm_Dir: z.string(),
  config_Dir: z.string(),
  bin_Dir: z.string(),
  cert_Dir: z.string(),
  cmd_Dir: z.string(),
  data_Dir: z.string(),
  log_Dir: z.string(),
  script_Dir: z.string(),
  def_Dir: z.string(),

  modeOfDataTransfer: z.string(), 
  fileType: z.string(),           
  fileFrequency: z.number(),      

  lastUpdatedBy: z.number(),      
  siteId: z.number(),            
  site_Configurationid: z.number(),
  ftpFolder: z.string(),        
});



export const FtpSaveSchema = FtpPayloadSchema;
export const FtpUpdateSchema = FtpPayloadSchema.partial();
export type FtpDTOType = z.infer<typeof FtpSaveSchema>;
export type FtpUpdateDTOType = z.infer<typeof FtpUpdateSchema>;
