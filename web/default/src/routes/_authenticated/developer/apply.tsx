import { createFileRoute } from '@tanstack/react-router'
import { DeveloperApply } from '@/features/developer/apply'

export const Route = createFileRoute('/_authenticated/developer/apply')({
  component: DeveloperApply,
})
