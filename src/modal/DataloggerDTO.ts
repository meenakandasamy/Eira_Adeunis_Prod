import type {
  DataloggerDTOType,
  DataloggerUpdateDTOType,
  // MappingParameterUpdateDTOType,
  MappingParameterSaveDTOType,
} from '@/Validation/Schema/Dataloggerschema';

export interface DataloggerDTO extends DataloggerDTOType {}
export interface DataloggerUpdateDTO extends DataloggerUpdateDTOType {}
export interface ParameterMappingDTO extends MappingParameterSaveDTOType {}
// export interface ParameterMappingUpdateDTO extends MappingParameterUpdateDTOType {}