/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMutation } from '@tanstack/react-query'
import { CheckCircle, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { api } from '@/lib/api'
import { Main } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

export function DeveloperVerify() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const search = useSearch({ from: '/_authenticated/developer/verify' })
  const token = (search as any).token || ''

  const [email, setEmail] = useState('')
  const [reason, setReason] = useState('')

  const submitMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/api/user/developer/apply', {
        desired_role: 'frontend',
        challenge_hash: token,
        reason,
        email,
        access_token: token,
      })
      return res.data
    },
    onSuccess: () => {
      toast.success(t('Application submitted successfully'))
      navigate({ to: '/developer/apply' })
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || t('Submission failed'))
    },
  })

  return (
    <Main>
      <div className='min-h-0 flex-1 overflow-auto px-3 py-3 sm:px-4 sm:py-6'>
        <div className='mx-auto max-w-2xl'>
          <div className='bg-card overflow-hidden rounded-lg border'>
            <div className='border-b bg-gradient-to-r from-emerald-500/5 via-green-500/5 to-teal-500/5 px-6 py-5'>
              <div className='flex items-center gap-3'>
                <div className='flex size-10 items-center justify-center rounded-xl bg-emerald-500/10'>
                  <CheckCircle className='size-5 text-emerald-500' />
                </div>
                <div>
                  <h2 className='text-lg font-bold tracking-tight'>{t('Congratulations!')}</h2>
                  <p className='text-muted-foreground mt-0.5 text-sm'>{t('You passed the challenge. Now fill in your application.')}</p>
                </div>
              </div>
            </div>
            <div className='space-y-5 p-6'>
              <div>
                <label className='text-sm font-medium'>{t('Your Email')}</label>
                <Input type='email' placeholder='email@example.com' value={email} onChange={(e) => setEmail(e.target.value)} className='mt-1.5' />
                <p className='text-muted-foreground mt-1 text-xs'>{t('We will contact you via this email')}</p>
              </div>
              <div>
                <label className='text-sm font-medium'>{t('Why do you want to become a developer?')}</label>
                <Textarea placeholder={t('Tell us about your motivation...')} value={reason} onChange={(e) => setReason(e.target.value)} className='mt-1.5 min-h-[140px]' />
              </div>
              <Button onClick={() => submitMutation.mutate()} disabled={!email || !reason || submitMutation.isPending} className='w-full' size='lg'>
                {submitMutation.isPending && <Loader2 className='mr-2 size-4 animate-spin' />}
                {t('Submit Application')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Main>
  )
}
