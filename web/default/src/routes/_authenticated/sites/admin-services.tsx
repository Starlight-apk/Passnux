import { createFileRoute } from '@tanstack/react-router'
import { AdminAllServices } from '@/features/sites/admin-services'

export const Route = createFileRoute('/_authenticated/sites/admin-services')({
  component: AdminAllServices,
})
