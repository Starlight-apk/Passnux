import { useState } from 'react'
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { EllipsisVertical, Globe, Loader2, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { formatTimestamp } from '@/lib/format'
import { Main } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CardStaggerContainer, CardStaggerItem } from '@/components/page-transition'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

export function AdminAllServices() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [editOpen, setEditOpen] = useState(false)
  const [editSvc, setEditSvc] = useState<any>(null)
  const [editForm, setEditForm] = useState({ name: '', storage_max: 0, traffic_max: 0, daily_cost: 0 })

  const { data, isLoading } = useQuery({
    queryKey: ['admin-all-services'],
    queryFn: () => api.get('/api/user/static-services').then(r => r.data.data || []),
  })

  const services = data || []

  const updateMutation = useMutation({
    mutationFn: async () => {
      await api.put(`/api/user/static-services/${editSvc.id}`, editForm)
    },
    onSuccess: () => { toast.success(t('Updated')); setEditOpen(false); queryClient.invalidateQueries({ queryKey: ['admin-all-services'] }) },
    onError: (err: any) => toast.error(err?.response?.data?.message || t('Failed')),
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => { await api.delete(`/api/user/static-services/${id}`) },
    onSuccess: () => { toast.success(t('Deleted')); queryClient.invalidateQueries({ queryKey: ['admin-all-services'] }) },
  })

  return (
    <Main>
      <div className='min-h-0 flex-1 overflow-auto px-3 py-3 sm:px-4 sm:py-6'>
        <div className='mx-auto max-w-6xl'>
          <h2 className='mb-4 text-lg font-bold tracking-tight'>{t('All Static Services')}</h2>

          <div className='bg-card overflow-hidden rounded-lg border'>
            {isLoading ? (
              <div className='flex justify-center p-8'><Loader2 className='size-6 animate-spin' /></div>
            ) : services.length === 0 ? (
              <div className='text-muted-foreground p-8 text-center text-sm'>{t('No services')}</div>
            ) : (
              <div className='divide-border/60 divide-y'>
                {services.map((svc: any) => (
                  <div key={svc.id} className='flex items-center justify-between px-5 py-4 transition-colors hover:bg-muted/50'>
                    <div className='min-w-0 flex-1'>
                      <div className='flex items-center gap-2'>
                        <Globe className='size-4 text-muted-foreground/60' />
                        <span className='text-sm font-medium'>{svc.name || svc.short_code}</span>
                        <span className='text-muted-foreground text-xs'>#{svc.id}</span>
                      </div>
                      <div className='text-muted-foreground mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-xs'>
                        <span>https://passnux.com/s/?code={svc.short_code}</span>
                        <span>{t('Creator')}: {svc.username || svc.user_id}</span>
                        <span>{formatTimestamp(svc.created_at)}</span>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant='ghost' size='sm' className='size-8'><EllipsisVertical className='size-4' /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align='end' className='w-36'>
                        <DropdownMenuItem onClick={() => {
                          setEditSvc(svc)
                          setEditForm({ name: svc.name || '', storage_max: svc.storage_max, traffic_max: svc.traffic_max, daily_cost: svc.daily_cost })
                          setEditOpen(true)
                        }}>
                          <Pencil className='mr-2 size-3.5' />{t('Edit')}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => { if (confirm(t('Are you sure?'))) deleteMutation.mutate(svc.id) }} className='text-red-500'>
                          <Trash2 className='mr-2 size-3.5' />{t('Delete')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader><DialogTitle>{t('Edit Service')}</DialogTitle></DialogHeader>
          <div className='space-y-4'>
            <div>
              <Label>{t('Name')}</Label>
              <Input value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} className='mt-1' />
            </div>
            <div>
              <Label>{t('Storage')} (MB)</Label>
              <Input type='number' value={editForm.storage_max} onChange={e => setEditForm({ ...editForm, storage_max: Number(e.target.value) })} className='mt-1' />
            </div>
            <div>
              <Label>{t('Bandwidth')} (MB)</Label>
              <Input type='number' value={editForm.traffic_max} onChange={e => setEditForm({ ...editForm, traffic_max: Number(e.target.value) })} className='mt-1' />
            </div>
            <div>
              <Label>{t('Daily Cost')}</Label>
              <Input type='number' value={editForm.daily_cost} onChange={e => setEditForm({ ...editForm, daily_cost: Number(e.target.value) })} className='mt-1' />
            </div>
          </div>
          <DialogFooter>
            <Button variant='outline' onClick={() => setEditOpen(false)}>{t('Cancel')}</Button>
            <Button onClick={() => updateMutation.mutate()} disabled={updateMutation.isPending}>{t('Save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Main>
  )
}
