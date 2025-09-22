import { z } from 'zod';

export const FtpPayloadSchema = z.object({
       siteId: z.number(),
  siteCode: z.string(),
  fileType: z.enum(["CSV", "XLSX", "JSON"]),
  modeOfTransfer: z.enum(["FTP", "API"]), 
  fileFrequency: z.number(), 
  createdBy: z.number(),
  ftpFolder: z.string(),
});



export const FtpSaveSchema = FtpPayloadSchema;
export const FtpUpdateSchema = FtpPayloadSchema.partial();
export type FtpDTOType = z.infer<typeof FtpSaveSchema>;
export type FtpUpdateDTOType = z.infer<typeof FtpUpdateSchema>;
