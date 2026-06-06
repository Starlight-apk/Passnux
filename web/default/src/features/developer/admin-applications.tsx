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
import { useTranslation } from 'react-i18next'
import { Check, EllipsisVertical, Loader2, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { formatTimestamp } from '@/lib/format'
import { Main } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { StatusBadge } from '@/components/status-badge'

export function DeveloperApplications() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [detailApp, setDetailApp] = useState<any>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-developer-applications'],
    queryFn: () => api.get('/api/user/developer/applications?page_size=100').then(r => r.data),
  })

  const apps = data?.data?.items || []
  const statusLabel = (s: number) => {
    if (s === 1) return t('Pending')
    if (s === 2) return t('Approved')
    return t('Rejected')
  }
  const statusVariant = (s: number) => s === 1 ? 'warning' : s === 2 ? 'success' : 'destructive' as any

  const handleViewDetail = useCallback(async (id: number) => {
    try {
      const res = await api.get(`/api/user/developer/applications/${id}`)
      setDetailApp(res.data.data)
      setDetailOpen(true)
    } catch { toast.error(t('Failed to load details')) }
  }, [t])

  const handleApprove = useCallback(async () => {
    if (!detailApp) return
    setActionLoading(true)
    try {
      await api.post(`/api/user/developer/applications/${detailApp.application.id}/approve`)
      toast.success(t('Application approved'))
      setDetailOpen(false)
      queryClient.invalidateQueries({ queryKey: ['admin-developer-applications'] })
    } catch { toast.error(t('Failed to approve')) }
    finally { setActionLoading(false) }
  }, [detailApp, queryClient, t])

  const handleReject = useCallback(async () => {
    if (!detailApp || !rejectReason) return
    setActionLoading(true)
    try {
      await api.post(`/api/user/developer/applications/${detailApp.application.id}/reject`, { reason: rejectReason })
      toast.success(t('Application rejected'))
      setDetailOpen(false)
      setRejectOpen(false)
      queryClient.invalidateQueries({ queryKey: ['admin-developer-applications'] })
    } catch { toast.error(t('Failed to reject')) }
    finally { setActionLoading(false) }
  }, [detailApp, rejectReason, queryClient, t])

  const handleDeleteById = useCallback(async (id: number) => {
    if (!confirm(t('Are you sure?'))) return
    try {
      await api.delete(`/api/user/developer/applications/${id}`)
      toast.success(t('Application deleted'))
      setDetailOpen(false)
      queryClient.invalidateQueries({ queryKey: ['admin-developer-applications'] })
    } catch { toast.error(t('Failed to delete')) }
  }, [queryClient, t])

  return (
    <Main>
      <div className='min-h-0 flex-1 overflow-auto px-3 py-3 sm:px-4 sm:py-6'>
        <div className='mx-auto max-w-5xl'>
          <h2 className='mb-4 text-lg font-bold tracking-tight'>{t('Developer Applications')}</h2>

          <div className='bg-card overflow-hidden rounded-lg border'>
            <div className='divide-border/60 divide-y'>
              {isLoading ? (
                <div className='flex justify-center p-8'><Loader2 className='size-6 animate-spin' /></div>
              ) : apps.length === 0 ? (
                <div className='text-muted-foreground p-8 text-center text-sm'>{t('No applications')}</div>
              ) : (
                apps.map((app: any) => (
                  <div key={app.id} className='flex items-center justify-between px-5 py-4 transition-colors hover:bg-muted/50'>
                    <div className='min-w-0 flex-1'>
                      <div className='flex items-center gap-2'>
                        <span className='text-sm font-medium'>#{app.id}</span>
                        <StatusBadge label={statusLabel(app.status)} variant={statusVariant(app.status)} copyable={false} />
                      </div>
                      <div className='text-muted-foreground mt-0.5 text-xs'>
                        {t('User')}: {app.user_id} · {app.desired_role} · {formatTimestamp(app.created_at)}
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant='ghost' size='sm' className='size-8'>
                          <EllipsisVertical className='size-4' />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align='end' className='w-36'>
                        <DropdownMenuItem onClick={() => handleViewDetail(app.id)}>
                          {t('Details')}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleDeleteById(app.id)} className='text-red-500'>
                          <Trash2 className='mr-2 size-3.5' />
                          {t('Delete')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className='sm:max-w-lg'>
          <DialogHeader><DialogTitle>{t('Application Details')}</DialogTitle></DialogHeader>
          {detailApp && (
            <div className='space-y-4'>
              <div className='grid grid-cols-2 gap-4 text-sm'>
                <div>
                  <span className='text-muted-foreground'>{t('Username')}:</span>
                  <p className='font-medium'>{detailApp.username}</p>
                </div>
                <div>
                  <span className='text-muted-foreground'>{t('Status')}:</span>
                  <StatusBadge label={statusLabel(detailApp.application.status)} variant={statusVariant(detailApp.application.status)} copyable={false} />
                </div>
                <div>
                  <span className='text-muted-foreground'>{t('Role')}:</span>
                  <p className='font-medium'>{detailApp.application.desired_role}</p>
                </div>
                <div>
                  <span className='text-muted-foreground'>{t('Email')}:</span>
                  <p className='font-medium'>{detailApp.application.email}</p>
                </div>
              </div>

              {detailApp.application.reason && (
                <div>
                  <span className='text-muted-foreground text-sm'>{t('Reason')}:</span>
                  <div className='bg-muted mt-1 whitespace-pre-wrap rounded-lg p-3 text-sm'>{detailApp.application.reason}</div>
                </div>
              )}
              {detailApp.application.reject_reason && (
                <div>
                  <span className='text-muted-foreground text-sm'>{t('Reject Reason')}:</span>
                  <div className='bg-muted mt-1 whitespace-pre-wrap rounded-lg p-3 text-sm text-red-500'>{detailApp.application.reject_reason}</div>
                </div>
              )}

              {detailApp.application.answers && detailApp.questions && (
                <div>
                  <span className='text-muted-foreground text-sm font-medium'>{t('Quiz Answers')}:</span>
                  <div className='bg-muted mt-2 space-y-2 rounded-lg p-3'>
                    {(() => {
                      const answers = JSON.parse(detailApp.application.answers || '[]')
                      return (detailApp.questions || []).map((q: any, i: number) => (
                        <div key={i} className='text-xs'>
                          <p className='font-medium'>Q{i+1}: {q.q}</p>
                          <p className={answers[i] === q.a ? 'text-emerald-600 mt-0.5' : 'text-red-500 mt-0.5'}>
                            {t('Answer')}: {answers[i] || t('No answer')}
                            {answers[i] === q.a && <span className='ml-1 text-emerald-600'>✓</span>}
                            {answers[i] !== q.a && q.a && <span className='ml-1 text-muted-foreground'>（{t('Correct')}: {q.a}）</span>}
                          </p>
                        </div>
                      ))
                    })()}
                  </div>
                </div>
              )}

              <div className='text-muted-foreground text-xs'>{t('Submitted')}: {formatTimestamp(detailApp.application.created_at)}</div>

              {detailApp.application.status === 1 && (
                <DialogFooter className='gap-2 sm:gap-0'>
                  <Button variant='destructive' onClick={() => setRejectOpen(true)}>
                    <X className='size-4' /> {t('Reject')}
                  </Button>
                  <Button onClick={handleApprove} disabled={actionLoading}>
                    {actionLoading ? <Loader2 className='size-4 animate-spin' /> : <Check className='size-4' />}
                    {t('Approve')}
                  </Button>
                </DialogFooter>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader><DialogTitle>{t('Reject Application')}</DialogTitle></DialogHeader>
          <div className='space-y-4'>
            <Label>{t('Reject Reason')}</Label>
            <Textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder={t('Please provide a reason...')} />
          </div>
          <DialogFooter>
            <Button variant='outline' onClick={() => setRejectOpen(false)}>{t('Cancel')}</Button>
            <Button variant='destructive' onClick={handleReject} disabled={!rejectReason || actionLoading}>
              {t('Confirm Reject')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Main>
  )
}
