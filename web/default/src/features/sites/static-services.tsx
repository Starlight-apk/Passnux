import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Cloud, Globe, Loader2, ShieldCheck, ShoppingCart, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { formatTimestamp } from '@/lib/format'
import { Main } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CardStaggerContainer, CardStaggerItem } from '@/components/page-transition'
import { useAuthStore } from '@/stores/auth-store'
import { ROLE } from '@/lib/roles'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { formatQuota } from '@/lib/format'

const TIERS = [
  { id: 'basic', name: 'Basic', storage: '100MB', traffic: '5GB/mo', price: 0, desc: 'Free for everyone' },
  { id: 'standard', name: 'Standard', storage: '1GB', traffic: '50GB/mo', price: 500000, desc: '~1元/天' },
  { id: 'pro', name: 'Pro', storage: '10GB', traffic: '500GB/mo', price: 5000000, desc: '~10元/天' },
]

export function SitesStaticServices() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [buyOpen, setBuyOpen] = useState(false)
  const [selectedTier, setSelectedTier] = useState('')
  const userRole = useAuthStore((s) => s.auth.user?.role)
  const isFree = userRole !== undefined && userRole >= ROLE.ADMIN

  const { data, isLoading } = useQuery({
    queryKey: ['sites-static-services'],
    queryFn: () => api.get('/api/user/console/static-services').then(r => r.data.data || []),
  })

  const services = data || []

  const buyMutation = useMutation({
    mutationFn: async (tier: string) => {
      const res = await api.post('/api/user/console/static-services', { tier })
      return res.data
    },
    onSuccess: () => {
      toast.success(t('Service created'))
      setBuyOpen(false)
      queryClient.invalidateQueries({ queryKey: ['sites-static-services'] })
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || t('Failed to create service'))
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/user/console/static-services/${id}`)
    },
    onSuccess: () => {
      toast.success(t('Service deleted'))
      queryClient.invalidateQueries({ queryKey: ['sites-static-services'] })
    },
  })

  const statusBadge = (status: number) => {
    if (status === 1) return <Badge className='bg-emerald-500/10 text-emerald-500 border-emerald-500/20'>{t('Active')}</Badge>
    return <Badge className='bg-red-500/10 text-red-500 border-red-500/20'>{t('Suspended')}</Badge>
  }

  return (
    <Main>
      <div className='min-h-0 flex-1 overflow-auto px-3 py-3 sm:px-4 sm:py-6'>
        <div className='mx-auto max-w-5xl space-y-4 sm:space-y-6'>
          <CardStaggerContainer>
            <CardStaggerItem>
              <div className='flex items-center justify-between'>
                <h2 className='text-lg font-bold tracking-tight'>{t('Static Services')}</h2>
                <Button onClick={() => setBuyOpen(true)} size='sm'>
                  <ShoppingCart className='mr-1.5 size-4' />
                  {t('Purchase')}
                </Button>
              </div>
            </CardStaggerItem>
          </CardStaggerContainer>

          {isFree && (
            <CardStaggerContainer>
              <CardStaggerItem>
                <div className='bg-primary/5 border border-primary/20 rounded-lg p-4'>
                  <div className='flex items-center gap-3'>
                    <ShieldCheck className='size-5 text-primary' />
                    <div>
                      <p className='text-sm font-medium text-primary'>{t('Admin detected, all services are free')}</p>
                      <p className='text-muted-foreground mt-0.5 text-xs'>{t('As an administrator, all static service tiers are free for you.')}</p>
                    </div>
                  </div>
                </div>
              </CardStaggerItem>
            </CardStaggerContainer>
          )}

          {services.length === 0 ? (
            <CardStaggerContainer>
              <CardStaggerItem>
                <div className='bg-card rounded-lg border p-12 text-center'>
                  <Cloud className='mx-auto mb-3 size-10 text-muted-foreground/40' />
                  <h3 className='text-base font-medium'>{t('No static services')}</h3>
                  <p className='text-muted-foreground mt-1 text-sm'>{t('Purchase a static service to host your websites and files.')}</p>
                  <Button onClick={() => setBuyOpen(true)} className='mt-4'>{t('Get Started')}</Button>
                </div>
              </CardStaggerItem>
            </CardStaggerContainer>
          ) : (
            <CardStaggerContainer className='space-y-3'>
              {services.map((svc: any) => (
                <CardStaggerItem key={svc.id}>
                  <div className='bg-card rounded-lg border p-4 transition-all hover:shadow-sm'>
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center gap-3'>
                        <div className='bg-primary/10 flex size-10 items-center justify-center rounded-xl'>
                          <Globe className='size-5 text-primary' />
                        </div>
                        <div>
                          <div className='flex items-center gap-2'>
                            <span className='font-semibold text-sm'>{svc.tier?.toUpperCase()}</span>
                            {statusBadge(svc.status)}
                          </div>
                          <div className='text-muted-foreground mt-0.5 text-xs'>
                            {svc.short_code} · {t('Storage')}: {svc.storage_used}/{svc.storage_max}MB · {formatTimestamp(svc.created_at)}
                          </div>
                        </div>
                      </div>
                      <div className='flex items-center gap-2'>
                        <Button variant='outline' size='sm' asChild><Link to="/sites/static/$id" params={{ id: String(svc.id) }}>
                          {t('Manage')}
                        </Link></Button>
                        <Button variant='ghost' size='sm' onClick={() => deleteMutation.mutate(svc.id)} className='text-red-500'>
                          <Trash2 className='size-4' />
                        </Button>
                      </div>
                    </div>
                    <div className='mt-3 grid grid-cols-3 gap-3'>
                      <div className='bg-muted/50 rounded-lg p-2.5 text-center'>
                        <div className='text-xs text-muted-foreground'>{t('Storage')}</div>
                        <div className='mt-0.5 text-sm font-semibold'>{svc.storage_used}/{svc.storage_max}MB</div>
                      </div>
                      <div className='bg-muted/50 rounded-lg p-2.5 text-center'>
                        <div className='text-xs text-muted-foreground'>{t('Traffic')}</div>
                        <div className='mt-0.5 text-sm font-semibold'>{svc.traffic_used}/{svc.traffic_max}MB</div>
                      </div>
                      <div className='bg-muted/50 rounded-lg p-2.5 text-center'>
                        <div className='text-xs text-muted-foreground'>{t('Daily Cost')}</div>
                        <div className='mt-0.5 text-sm font-semibold'>{formatQuota(svc.daily_cost)}</div>
                      </div>
                    </div>
                  </div>
                </CardStaggerItem>
              ))}
            </CardStaggerContainer>
          )}
        </div>
      </div>

      <Dialog open={buyOpen} onOpenChange={setBuyOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader><DialogTitle>{t('Purchase Static Service')}</DialogTitle></DialogHeader>
          <div className='space-y-4 py-2'>
            <div className='bg-muted/50 rounded-xl p-4 space-y-3'>
              <div className='flex items-center justify-between text-sm'>
                <span className='text-muted-foreground'>{t('Storage')}</span>
                <span className='font-semibold'>100 MB</span>
              </div>
              <div className='flex items-center justify-between text-sm'>
                <span className='text-muted-foreground'>{t('Daily Bandwidth')}</span>
                <span className='font-semibold'>500 MB</span>
              </div>
              <div className='flex items-center justify-between text-sm'>
                <span className='text-muted-foreground'>{t('Daily Cost')}</span>
                <span className='font-semibold'>{isFree ? t('Free') : formatQuota(500000) + '/day'}</span>
              </div>
            </div>
            {!isFree && (
              <p className='text-muted-foreground text-xs text-center'>{t('Charged daily. Insufficient balance will suspend the service.')}</p>
            )}
          </div>
          <DialogFooter>
            <Button variant='outline' onClick={() => setBuyOpen(false)}>{t('Cancel')}</Button>
            <Button onClick={() => buyMutation.mutate('basic')} disabled={buyMutation.isPending}>
              {buyMutation.isPending && <Loader2 className='mr-2 size-4 animate-spin' />}
              {isFree ? t('Create Free') : t('Purchase')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Main>
  )
}
