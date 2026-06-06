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
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ShieldCheck } from 'lucide-react'
import { api } from '@/lib/api'
import { useStatus } from '@/hooks/use-status'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Turnstile } from '@/components/turnstile'

export function BootVerification() {
  const { t } = useTranslation()
  const { status } = useStatus()
  const turnstileEnabled = status?.turnstile_check_enabled === true
  const turnstileSiteKey = status?.turnstile_site_key || ''

  const [open, setOpen] = useState(false)
  const [widgetKey, setWidgetKey] = useState(0)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function check() {
      try {
        const res = await api.get('/api/boot-check')
        const data = res.data
        if (!cancelled && data?.success && data?.data?.requires_verification) {
          setOpen(true)
        }
      } catch {
        // 忽略错误
      } finally {
        if (!cancelled) setChecking(false)
      }
    }
    check()
    return () => { cancelled = true }
  }, [])

  const handleVerified = useCallback(
    async (token: string) => {
      if (!token) return
      try {
        await api.post('/api/boot-verify', { turnstile: token })
        setOpen(false)
      } catch {
        setWidgetKey((k) => k + 1)
      }
    },
    []
  )

  if (checking || !open || !turnstileEnabled || !turnstileSiteKey) return null

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        className='sm:max-w-md'
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <div className='mx-auto mb-2 flex size-12 items-center justify-center rounded-2xl bg-blue-500/10'>
            <ShieldCheck className='size-6 text-blue-500' />
          </div>
          <DialogTitle className='text-center'>
            {t('Security Verification')}
          </DialogTitle>
        </DialogHeader>
        <div className='text-muted-foreground text-center text-sm'>
          {t('The server has been restarted. Please complete the security check to continue.')}
        </div>
        <div className='flex justify-center py-4'>
          <Turnstile
            key={widgetKey}
            siteKey={turnstileSiteKey}
            onVerify={handleVerified}
            onExpire={() => setWidgetKey((k) => k + 1)}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
