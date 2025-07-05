import { createFileRoute } from '@tanstack/react-router'
import EquipmentDetails from '../../components/Equipment/equipmentDetails'

function RouteComponent() {
  return <EquipmentDetails
  hasCreateAccess={true} hasUpdateAccess={true}
  />
}

export const Route = createFileRoute('/user/equipmentDetails')({
  component: RouteComponent,
})