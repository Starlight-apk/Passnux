import { createFileRoute } from '@tanstack/react-router'
import { DeveloperVerify } from '@/features/developer/verify'

export const Route = createFileRoute('/_authenticated/developer/verify')({
  component: DeveloperVerify,
})
