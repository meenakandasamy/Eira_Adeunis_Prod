import { baseUrl } from './baseUrl';
import { Validator } from '@/Validation/Schema/ValidatorData';
import { EquipmentSaveSchema, EquipmentUpdateSchema } from '@/Validation/Schema/EquipmentSchema';
import type { EquipmentSaveDTO, EquipmentUpdateDTO } from '@/modal/equipmentDTO';

enum EquipmentEndpoints {
  addEquipment = import.meta.env.VITE_ADD_EQUIPMENT_TYPE,
  updateEquipment = import.meta.env.VITE_UPDATE_EQUIPMENT_TYPE,
}

export const AddEquipment = async (payload: EquipmentSaveDTO) => {
  const normalized: EquipmentSaveDTO = {
    ...payload,
    remarks: payload?.remarks ?? '',
  };

  const parsed = Validator.parse(EquipmentSaveSchema, normalized);
  if (!parsed.success) throw new Error(JSON.stringify(parsed.error));

  const res = await baseUrl.post(`${EquipmentEndpoints.addEquipment}`, parsed.data as any);
  return res.data;
};

export const UpdateEquipment = async (
  equipmentTypeId: string | number,
  payload: EquipmentUpdateDTO,
) => {
  const normalized: EquipmentUpdateDTO = { ...payload, equipmentTypeId };
  const parsed = Validator.parse(EquipmentUpdateSchema, normalized);
  if (!parsed.success) throw new Error(JSON.stringify(parsed.error));

  const res = await baseUrl.put(
    `${EquipmentEndpoints.updateEquipment}/${equipmentTypeId}`,
    parsed.data as any,
  );
  return res.data;
};

export const EquipmentService = {
  AddEquipment,
  UpdateEquipment,
};


