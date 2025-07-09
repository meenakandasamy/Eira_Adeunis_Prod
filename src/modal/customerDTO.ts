import type {
  CustomerDTOType,
  CustomerUpdateDTOType,
} from '@/Validation/Schema/Customerschema';

export interface CustomerDTO extends CustomerDTOType {}

export interface CustomerUpdateDTO extends CustomerUpdateDTOType {}
