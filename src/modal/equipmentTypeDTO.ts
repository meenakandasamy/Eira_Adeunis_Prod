export interface EquipmentTypeDTO {
  equipmentTypeId: number;
  equipmentType: string;
  description?: string;
  status: number;
  createdBy: string;
  createdDate?: string;
  lastUpdatedBy?: string;
  lastUpdatedDate?: string;
  customerIds?: number[];
  companyId?: number;
}

export interface EquipmentTypeSaveDTO {
  equipmentType: string;
  description?: string;
  status: number;
  createdBy: string;
  customerIds?: number[];
  companyId?: number;
}

export interface EquipmentTypeUpdateDTO {
  equipmentTypeId: number;
  equipmentType: string;
  description?: string;
  status: number;
  lastUpdatedBy: string;
  customerIds?: number[];
  companyId?: number;
}
