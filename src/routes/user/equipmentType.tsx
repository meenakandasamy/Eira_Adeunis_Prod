import { createFileRoute } from '@tanstack/react-router'
import EquipmentType from '../../components/equipmentType/equipmentType'

function RouteComponent() {
  return <EquipmentType />
}

export const Route = createFileRoute('/user/equipmentType')({
  component: RouteComponent,
})