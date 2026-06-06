import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Cloud, HardDrive, Server } from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import { api } from '@/lib/api'
import { Main } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { CardStaggerContainer, CardStaggerItem } from '@/components/page-transition'
import { Skeleton } from '@/components/ui/skeleton'

const PIE_COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b']

export function SitesDashboard() {
  const { t } = useTranslation()

  const { data, isLoading } = useQuery({
    queryKey: ['sites-dashboard'],
    queryFn: () => api.get('/api/user/console/dashboard').then(r => r.data.data),
  })

  const servicesCount = data?.services_count || 0
  const storage = data?.storage || { total: 0, html_css: 0, images: 0, scripts: 0, others: 0 }

  const pieData = [
    { name: 'HTML/CSS', value: storage.html_css || 0 },
    { name: 'Images', value: storage.images || 0 },
    { name: 'Scripts', value: storage.scripts || 0 },
    { name: 'Others', value: storage.others || 0 },
  ].filter(d => d.value > 0)

  const totalMB = pieData.reduce((s, d) => s + d.value, 0)

  return (
    <Main>
      <div className='min-h-0 flex-1 overflow-auto px-3 py-3 sm:px-4 sm:py-6'>
        <div className='mx-auto max-w-6xl space-y-4 sm:space-y-6'>
          <CardStaggerContainer>
            <CardStaggerItem>
              <h2 className='text-lg font-bold tracking-tight'>{t('Sites Dashboard')}</h2>
            </CardStaggerItem>
          </CardStaggerContainer>

          {servicesCount === 0 ? (
            <CardStaggerContainer>
              <CardStaggerItem>
                <div className='bg-card rounded-lg border p-12 text-center'>
                  <Cloud className='mx-auto mb-3 size-12 text-muted-foreground/30' />
                  <h3 className='text-base font-medium'>{t('No static services yet')}</h3>
                  <p className='text-muted-foreground mt-1 text-sm leading-relaxed'>{t('Create a static service to deploy your website.')}</p>
                  <Button className='mt-4' onClick={() => window.location.href = '/sites/static'}>{t('Create Service')}</Button>
                </div>
              </CardStaggerItem>
            </CardStaggerContainer>
          ) : (
            <>
              <CardStaggerContainer className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
                <CardStaggerItem>
                  <div className='bg-card rounded-lg border p-5'>
                    <div className='flex items-center gap-3'>
                      <div className='bg-blue-500/10 flex size-12 items-center justify-center rounded-xl'>
                        <Server className='size-6 text-blue-500' />
                      </div>
                      <div>
                        <div className='text-muted-foreground text-sm'>{t('Total Services')}</div>
                        <div className='text-3xl font-bold tracking-tight'>{servicesCount}</div>
                      </div>
                    </div>
                  </div>
                </CardStaggerItem>
                <CardStaggerItem>
                  <div className='bg-card rounded-lg border p-5'>
                    <div className='flex items-center gap-3'>
                      <div className='bg-emerald-500/10 flex size-12 items-center justify-center rounded-xl'>
                        <HardDrive className='size-6 text-emerald-500' />
                      </div>
                      <div>
                        <div className='text-muted-foreground text-sm'>{t('Total Storage')}</div>
                        <div className='text-3xl font-bold tracking-tight'>{storage.total || 0} MB</div>
                      </div>
                    </div>
                  </div>
                </CardStaggerItem>
              </CardStaggerContainer>

              <CardStaggerContainer>
                <CardStaggerItem>
                  <div className='bg-card rounded-lg border p-5'>
                    <h3 className='mb-4 text-sm font-semibold'>{t('Traffic (last 30 days)')}</h3>
                    {isLoading ? (
                      <Skeleton className='h-48 w-full' />
                    ) : (
                      <ResponsiveContainer width='100%' height={200}>
                        <LineChart data={data?.traffic || [{date:'-',inbound:0,outbound:0}]}>
                          <CartesianGrid strokeDasharray='3 3' className='stroke-border/50' />
                          <XAxis dataKey='date' tick={{fontSize:11}} className='text-muted-foreground' />
                          <YAxis tick={{fontSize:11}} className='text-muted-foreground' />
                          <Tooltip />
                          <Line type='monotone' dataKey='inbound' stroke='#3b82f6' strokeWidth={2} dot={false} name={t('Inbound')} />
                          <Line type='monotone' dataKey='outbound' stroke='#8b5cf6' strokeWidth={2} dot={false} name={t('Outbound')} />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </CardStaggerItem>
              </CardStaggerContainer>

              <div className='grid grid-cols-1 gap-4 xl:grid-cols-[1fr_360px]'>
                <CardStaggerContainer>
                  <CardStaggerItem>
                    <div className='bg-card rounded-lg border p-5'>
                      <h3 className='mb-4 text-sm font-semibold'>{t('File Distribution')}</h3>
                      {isLoading ? (
                        <Skeleton className='h-48 w-full' />
                      ) : pieData.length === 0 ? (
                        <div className='text-muted-foreground flex h-48 items-center justify-center text-sm'>{t('No files uploaded yet')}</div>
                      ) : (
                        <div className='space-y-3'>
                          {pieData.map((item, i) => (
                            <div key={i} className='flex items-center gap-3'>
                              <div className='size-3 shrink-0 rounded-full' style={{ backgroundColor: PIE_COLORS[i] }} />
                              <div className='flex-1'>
                                <div className='flex items-center justify-between text-sm'>
                                  <span className='text-muted-foreground'>{item.name}</span>
                                  <span className='font-medium'>{item.value} MB</span>
                                </div>
                                <div className='bg-muted mt-1 h-1.5 w-full overflow-hidden rounded-full'>
                                  <div className='h-full rounded-full transition-all' style={{ width: `${(item.value / totalMB) * 100}%`, backgroundColor: PIE_COLORS[i] }} />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardStaggerItem>
                </CardStaggerContainer>

                <CardStaggerContainer>
                  <CardStaggerItem>
                    <div className='bg-card rounded-lg border p-5'>
                      <h3 className='mb-4 text-sm font-semibold'>{t('Storage Breakdown')}</h3>
                      {isLoading ? (
                        <Skeleton className='h-48 w-full' />
                      ) : pieData.length === 0 ? (
                        <div className='text-muted-foreground flex h-48 items-center justify-center text-sm'>{t('No files')}</div>
                      ) : (
                        <div className='flex flex-col items-center'>
                          <ResponsiveContainer width='100%' height={180}>
                            <PieChart>
                              <Pie data={pieData} cx='50%' cy='50%' innerRadius={50} outerRadius={75} paddingAngle={3} dataKey='value'>
                                {pieData.map((_, i) => (<Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />))}
                              </Pie>
                            </PieChart>
                          </ResponsiveContainer>
                          <div className='mt-2 flex flex-wrap justify-center gap-3'>
                            {pieData.map((item, i) => (
                              <div key={i} className='flex items-center gap-1.5 text-xs'>
                                <div className='size-2.5 rounded-full' style={{ backgroundColor: PIE_COLORS[i] }} />
                                <span className='text-muted-foreground'>{item.name}</span>
                                <span className='font-medium'>{item.value}MB</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardStaggerItem>
                </CardStaggerContainer>
              </div>
            </>
          )}
        </div>
      </div>
    </Main>
  )
}
