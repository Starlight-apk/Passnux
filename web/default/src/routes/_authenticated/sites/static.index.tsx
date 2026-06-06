import { createFileRoute } from '@tanstack/react-router'
import { SitesStaticServices } from '@/features/sites/static-services'

export const Route = createFileRoute('/_authenticated/sites/static/')({
  component: SitesStaticServices,
})
