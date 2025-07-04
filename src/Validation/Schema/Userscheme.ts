// import { z } from 'zod'

// const BaseUserSchema = z.object({
//   createdDate: z.number(),
//   lastUpdatedDate: z.number(),
//   deviceId: z.string().nullable(),
//   dashboardFlag: z.boolean(),
//   accessType: z.number(),
//   ticketCount: z.boolean(),
//   alertCount: z.boolean(),
//   accesstoken: z.string().nullable(),
//   useradditionalfield: z.array(z.any()),
//   state: z.string(),
//   country: z.string(),
//   status: z.number(),
//   userTypeName: z.string(),
//   isNewUser: z.boolean(),
//   userTypeId: z.number(),
//   customerName: z.string(),
//   createdBy: z.number(),
//   emailId: z.string().email(),
//   userId: z.number(),
//   encryptedPassword: z.string(),
//   lastUpdatedBy: z.number().nullable(),
//   login_Attempt: z.number(),
//   first_Login: z.boolean(),
//   mobileNo: z.string(),
//   postalCode: z.number(),
//   firstName: z.string(),
//   city: z.string(),
//   companyId: z.number(),
//   lastName: z.string(),
//   roleId: z.number(),
//   designation: z.string(),
//   customerId: z.number(),
//   roleName: z.string(),
//   attempt_Timestamp: z.any().nullable(),
// })

// // ✅ Full schema for creation
// export const UserSaveSchema = BaseUserSchema

// // ✅ Partial schema for update
// export const UserUpdateSchema = BaseUserSchema.partial()

// // ✅ DTO types
// export type UserDTOType = z.infer<typeof UserSaveSchema>
// export type UserUpdateDTOType = z.infer<typeof UserUpdateSchema>
// src/Validation/Schema/UserSchema.ts

// @/Validation/Schema/Userscheme.ts
import { z } from 'zod';

const BaseUserSchema = z.object({
  createdDate: z.number(),
  lastUpdatedDate: z.number(),
  deviceId: z.string().nullable(),
  dashboardFlag: z.boolean(),
  accessType: z.number(),
  ticketCount: z.boolean(),
  alertCount: z.boolean(),
  accesstoken: z.string().nullable(),
  useradditionalfield: z.array(z.any()),
  state: z.string(),
  country: z.string(),
  status: z.number(),
  userTypeName: z.string(),
  isNewUser: z.boolean(),
  userTypeId: z.number(),
  customerName: z.string(),
  createdBy: z.number(),
  emailId: z.string().email(),
  userId: z.number(),
  encryptedPassword: z.string(),
lastUpdatedBy: z.number(),
  login_Attempt: z.number(),
  first_Login: z.boolean(),
  mobileNo: z.string(),
  postalCode: z.number(),
  firstName: z.string(),
  city: z.string(),
  companyId: z.number(),
  lastName: z.string(),
  roleId: z.number(),
  designation: z.string(),
  customerId: z.number(),
  roleName: z.string(),
  attempt_Timestamp: z.any().nullable(),
});

export const UserSaveSchema = BaseUserSchema;
export const UserUpdateSchema = BaseUserSchema.partial();

export type UserDTOType = z.infer<typeof UserSaveSchema>;
export type UserUpdateDTOType = z.infer<typeof UserUpdateSchema>;
