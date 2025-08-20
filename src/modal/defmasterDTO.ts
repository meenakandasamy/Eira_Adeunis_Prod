import type {
  DefmasterDTOType,
  DefmasterUpdateDTOType,
     MappingParameterUpdateDTOType,
  MappingParameterSaveDTOType,
} from '@/Validation/Schema/Defmasterschema';

export interface DefmasterDTO extends DefmasterDTOType {}
export interface DefmasterUpdateDTO extends DefmasterUpdateDTOType {}
export interface ParameterMappingDTO extends MappingParameterSaveDTOType {}
 export interface ParameterMappingUpdateDTO extends MappingParameterUpdateDTOType {}
