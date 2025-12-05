
import { z } from 'zod';

const BaseUserSchema = z.object({
  city: z.string(),
  country: z.string(),
  createdBy: z.number(),
  lastUpdatedBy: z.number(),
  emailId: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
  mobileNo: z.string(),
  postalCode: z.string(),
  state: z.string(),
  status: z.number(),
  userTypeId: z.number(),
  roleId: z.number(),
  companyId: z.number(),
customerId: z.number().nullable().optional(),
  designation: z.string(),
  useradditionalfield: z.array(z.any()),
  statusId:z.number(),
siteIds:z.array(z.number()),

siteName:z.any().optional(),

})
const BaseUserSchemaupdate = z.object({
  city: z.string(),
  country: z.string(),
  createdBy: z.number(),
  lastUpdatedBy: z.number(),
emailId: z
  .string()
  .regex(
    /^[\w.-]+@[\w-]+\.\w+$/,
    "Please enter a valid email ID"
  ),

  firstName: z.string(),
  lastName: z.string(),
  mobileNo: z.string(),
  postalCode: z.string(),
  state: z.string(),
  status: z.number(),
  userTypeId: z.number(),
  roleId: z.number(),
  companyId: z.number(),
  siteIds:z.array(z.number()),
  customerId: z.number().nullable().optional(),
  designation: z.string(),
  useradditionalfield: z.array(z.any()),
  userId: z.number().optional(),
siteName:z.any().optional(),

statusId:z.number()
})
export const UserSaveSchema = BaseUserSchema;
export const UserUpdateSchema = BaseUserSchemaupdate.partial();

export type UserDTOType = z.infer<typeof UserSaveSchema>;
export type UserUpdateDTOType = z.infer<typeof UserUpdateSchema>;
