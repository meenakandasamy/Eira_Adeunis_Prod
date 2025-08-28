export interface EquipmentSaveDTO {
  sectorTypeId: number | string;
  equipmentType: string;
  createdBy: string | number;
  manufacturer: string;
  remarks?: string;
  status: number | string;
  categoryId: number | string;
}

export interface EquipmentUpdateDTO {
  equipmentTypeId: number | string;
  sectorTypeId?: number | string;
  equipmentType?: string;
  lastUpdatedBy?: string | number;
  manufacturer?: string;
  remarks?: string;
  status?: number | string;
  categoryId?: number | string;
}


