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
import { useCallback, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Laptop, LogOut, Smartphone } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatTimestamp } from '@/lib/format'
import { getLoginSessions, deleteLoginSession } from '../api'

function isMobile(ua: string): boolean {
  return /mobile|android|iphone|ipad|phone/i.test(ua)
}

export function LoginSessionsCard() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['login-sessions'],
    queryFn: async () => {
      const res = await getLoginSessions()
      return res.data || []
    },
    staleTime: 10000,
  })

  const handleDelete = useCallback(
    async (id: number) => {
      setDeletingId(id)
      try {
        const res = await deleteLoginSession(id)
        if (res.success) {
          toast.success(t('Session deleted'))
          queryClient.invalidateQueries({ queryKey: ['login-sessions'] })
        } else {
          toast.error(res.message || t('Failed to delete session'))
        }
      } catch {
        toast.error(t('Failed to delete session'))
      } finally {
        setDeletingId(null)
      }
    },
    [queryClient, t]
  )

  if (isLoading) {
    return (
      <div className='bg-card overflow-hidden rounded-lg border transition-all duration-200 hover:shadow-md hover:-translate-y-0.5'>
        <div className='p-5'>
          <Skeleton className='h-5 w-32' />
          <div className='mt-4 space-y-3'>
            {[1, 2].map((i) => (
              <Skeleton key={i} className='h-16 w-full' />
            ))}
          </div>
        </div>
      </div>
    )
  }

  const sessions = data || []

  return (
    <div className='bg-card overflow-hidden rounded-lg border transition-all duration-200 hover:shadow-md hover:-translate-y-0.5'>
      <div className='border-b p-5'>
        <h3 className='text-sm font-semibold'>{t('Active Sessions')}</h3>
        <p className='text-muted-foreground mt-1 text-xs'>
          {t('Manage your active login sessions')}
        </p>
      </div>
      <div className='divide-border/60 divide-y'>
        {sessions.length === 0 ? (
          <div className='text-muted-foreground p-5 text-center text-sm'>
            {t('No active sessions')}
          </div>
        ) : (
          sessions.map((session) => (
            <div
              key={session.id}
              className='hover:bg-muted/50 flex items-center justify-between gap-3 px-5 py-3.5 transition-colors'
            >
              <div className='flex items-center gap-3 min-w-0'>
                <div className='bg-muted flex size-9 shrink-0 items-center justify-center rounded-lg'>
                  {isMobile(session.user_agent) ? (
                    <Smartphone className='size-4 text-blue-500' />
                  ) : (
                    <Laptop className='size-4 text-violet-500' />
                  )}
                </div>
                <div className='min-w-0'>
                  <div className='truncate text-sm font-medium'>
                    {session.device_name || t('Unknown device')}
                  </div>
                  <div className='text-muted-foreground truncate text-xs'>
                    {session.ip}
                    <span className='mx-1'>·</span>
                    {t('Last active')}: {formatTimestamp(session.last_active_time)}
                  </div>
                </div>
              </div>
              <Button
                variant='ghost'
                size='sm'
                className='shrink-0 gap-1.5 text-xs'
                onClick={() => handleDelete(session.id)}
                disabled={deletingId === session.id}
              >
                <LogOut className='size-3.5' />
                {deletingId === session.id ? t('Logging out...') : t('Logout')}
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
