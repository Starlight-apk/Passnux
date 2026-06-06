import { createFileRoute } from '@tanstack/react-router'
import { SitesDashboard } from '@/features/sites/dashboard'

export const Route = createFileRoute('/_authenticated/sites/')({
  component: SitesDashboard,
})
