import type {
  ExpectedDataSaveDTOType,
  ExpectedDataUpdateDTOType,
} from '@/Validation/Schema/ExpectedDataSchema'

export interface ExpectedDataDTO extends ExpectedDataSaveDTOType {}

export interface ExpectedDataUpdateDTO
  extends ExpectedDataUpdateDTOType {}
