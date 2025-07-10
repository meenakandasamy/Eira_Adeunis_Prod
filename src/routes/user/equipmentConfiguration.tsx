

import { createFileRoute } from '@tanstack/react-router'
import EquipmentConfig from '../../components/EquipmentConfig/equipmentConfig';

function RouteComponent() {
  return <EquipmentConfig hasCreateAccess={true} hasUpdateAccess={true} />;
}

export const Route = createFileRoute('/user/equipmentConfiguration')({
  component: RouteComponent,
});
