import { createFileRoute } from '@tanstack/react-router'
import { SitesServiceDetail } from '@/features/sites/service-detail'

export const Route = createFileRoute('/_authenticated/sites/static/$id')({
  component: SitesServiceDetail,
})
