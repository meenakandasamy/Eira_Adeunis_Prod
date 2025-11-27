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
    manufacturer?: string;
      categoryId?: number;
  equipmentType: string;
      lastUpdatedBy: string;
remarks?: string;
  status: number;
}
