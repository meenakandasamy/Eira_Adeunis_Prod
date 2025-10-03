import type {
  subscriptionDTOType,
 subscriptionUpdateDTOType,
 subscriptionlistDTOType
} from '@/Validation/Schema/subscriptionSchema';

export interface subscriptionDTO extends subscriptionDTOType {}
export interface subscriptionUpdateDTO extends subscriptionUpdateDTOType {}
export interface subscriptionlistDTO extends subscriptionlistDTOType {}
