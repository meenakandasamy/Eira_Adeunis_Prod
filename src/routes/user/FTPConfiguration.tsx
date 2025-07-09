import { createFileRoute } from '@tanstack/react-router'
import Ftpconfig from '../../components/FTP/ftpconfig'

function RouteComponent() {
  return <Ftpconfig 
  />
}

export const Route = createFileRoute('/user/FTPConfiguration')({
  component: RouteComponent,
})