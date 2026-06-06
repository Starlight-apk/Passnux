import { createFileRoute } from '@tanstack/react-router'
import { DeveloperApplications } from '@/features/developer/admin-applications'

export const Route = createFileRoute('/_authenticated/developer/applications')({
  component: DeveloperApplications,
})
