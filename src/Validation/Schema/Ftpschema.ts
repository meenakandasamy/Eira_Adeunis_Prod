import { z } from 'zod';

const FtpPayloadSchema = z.object({


  createdBy:z.number(),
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
