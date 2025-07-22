import { createFileRoute } from '@tanstack/react-router'
 import EquipmentCategory from '../../components/EquipmentCategory/equipmentCategory';
function RouteComponent() {
  return <EquipmentCategory
  hasCreateAccess={true} hasUpdateAccess={true}
  />
}

export const Route = createFileRoute('/user/equipmentCategory')({
  component: RouteComponent,
})