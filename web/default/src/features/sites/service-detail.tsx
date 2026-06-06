import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from '@tanstack/react-router'
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import { Cloud, FileText, GitBranch, Link2, Loader2, Globe, Settings, History, LayoutDashboard, Trash2, Upload, Copy } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { Main } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { CardStaggerContainer, CardStaggerItem } from '@/components/page-transition'

type Tab = 'overview' | 'builds' | 'access' | 'settings'

export function SitesServiceDetail() {
  const { t } = useTranslation()
  const { id } = useParams({ from: '/_authenticated/sites/static/$id' })
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>('overview')

  const TABS = [
    { key: 'overview' as Tab, label: t('Overview'), icon: LayoutDashboard },
    { key: 'builds' as Tab, label: t('Build History'), icon: History },
    { key: 'access' as Tab, label: t('Access URL'), icon: Globe },
    { key: 'settings' as Tab, label: t('Settings'), icon: Settings },
  ]

  const { data: services } = useQuery({
    queryKey: ['sites-static-services'],
    queryFn: () => api.get('/api/user/console/static-services').then(r => r.data.data || []),
  })
  const service = (services || []).find((s: any) => String(s.id) === String(id))

  const { data: files, isLoading: filesLoading } = useQuery({
    queryKey: ['static-files', id],
    queryFn: () => api.get('/api/user/console/static-services/' + id + '/files').then(r => r.data.data || []),
  })

  const { data: ghStatus } = useQuery({
    queryKey: ['gh-repo-status'],
    queryFn: () => api.get('/api/user/github/repos/status').then(r => r.data.data),
  })

  const [ghBound, setGhBound] = useState<boolean | null>(null)
  const [selectedRepo, setSelectedRepo] = useState('')
  const [selectedBranch, setSelectedBranch] = useState('main')
  const [artifactName, setArtifactName] = useState('')

  const { data: binding, refetch: refetchBinding } = useQuery({
    queryKey: ['service-binding', id],
    queryFn: () => api.get('/api/user/console/static-services/' + id + '/binding').then(r => r.data.data),
  })

  const { data: repos } = useQuery({
    queryKey: ['github-repos'],
    queryFn: () => api.get('/api/user/github/repos').then(r => r.data.data || []),
    enabled: ghBound === true,
    staleTime: 60000,
  })

  const bindMutation = useMutation({
    mutationFn: async () => api.post('/api/user/console/static-services/' + id + '/bind-repo', {
      repo: selectedRepo, branch: selectedBranch, artifact_name: artifactName,
    }),
    onSuccess: () => { toast.success(t('Repo bound')); refetchBinding() },
    onError: (err: any) => toast.error(err?.response?.data?.message || t('Bind failed')),
  })

  const unbindMutation = useMutation({
    mutationFn: async () => api.delete('/api/user/console/static-services/' + id + '/unbind-repo'),
    onSuccess: () => { toast.success(t('Repo unbound')); refetchBinding(); setSelectedRepo(''); setArtifactName('') },
  })

  useEffect(() => { if (ghStatus) setGhBound(ghStatus.bound) }, [ghStatus])

  const handleBindGH = useCallback(async () => {
    const res = await api.get('/api/user/github/repos/authorize')
    window.location.href = res.data.data.redirect_url
  }, [])

  const handleUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !file.name.endsWith('.zip')) { toast.error(t('Only ZIP files are supported')); return }
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await api.post('/api/user/console/static-services/' + id + '/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      if (res.data.success) {
        const r = res.data.data
        let msg = t('Extracted') + ': ' + r.extracted + ' ' + t('files')
        if (r.rejected?.length > 0) msg += ', ' + t('Rejected') + ': ' + r.rejected.length
        toast.success(msg)
        queryClient.invalidateQueries({ queryKey: ['static-files', id] })
      }
    } catch (err: any) { toast.error(err?.response?.data?.message || t('Upload failed')) }
    finally { setUploading(false); if (fileInputRef.current) fileInputRef.current.value = '' }
  }, [id, queryClient, t])

  const handleDeleteFile = useCallback(async (path: string) => {
    if (!confirm(t('Are you sure?'))) return
    try {
      await api.delete('/api/user/console/static-services/' + id + '/files?path=' + encodeURIComponent(path))
      queryClient.invalidateQueries({ queryKey: ['static-files', id] })
      toast.success(t('File deleted'))
    } catch { toast.error(t('Failed to delete')) }
  }, [id, queryClient, t])

  const handleDeleteService = useCallback(async () => {
    if (!confirm(t('Are you sure you want to delete this service?'))) return
    try {
      await api.delete('/api/user/console/static-services/' + id)
      toast.success(t('Service deleted'))
      window.location.href = '/sites/static'
    } catch { toast.error(t('Failed to delete service')) }
  }, [id, t])

  const fileList = files || []
  const totalSizeBytes = fileList.reduce((s: number, f: any) => s + f.size, 0)

  return (
    <Main>
      <div className='min-h-0 flex-1 overflow-auto px-3 py-3 sm:px-4 sm:py-6'>
        <div className='mx-auto max-w-6xl space-y-4 sm:space-y-6'>
          <CardStaggerContainer>
            <CardStaggerItem>
              <div className='flex items-center justify-between'>
                <Button variant='ghost' size='sm' onClick={() => window.location.href = '/sites/static'}>← {t('Back')}</Button>
                <div className='text-right'>
                  <h2 className='text-lg font-bold tracking-tight'>{service?.short_code || t('Service')}</h2>
                  {service && <p className='text-muted-foreground text-xs'>{service.tier?.toUpperCase()} · {t('Storage')}: {service.storage_used}/{service.storage_max}MB</p>}
                </div>
              </div>
            </CardStaggerItem>
          </CardStaggerContainer>

          <CardStaggerContainer>
            <CardStaggerItem>
              <div className='bg-card rounded-lg border p-1 flex gap-1'>
                {TABS.map(tab => (
                  <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                      activeTab === tab.key ? 'bg-primary text-primary-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                    }`}
                  >
                    <tab.icon className='size-4' />{tab.label}
                  </button>
                ))}
              </div>
            </CardStaggerItem>
          </CardStaggerContainer>

          {activeTab === 'overview' && (
            <div className='grid grid-cols-1 gap-4 xl:grid-cols-[1fr_1fr]'>
              <CardStaggerContainer>
                <CardStaggerItem>
                  <div className='bg-card rounded-lg border p-5'>
                    <h3 className='text-sm font-semibold mb-3'>{t('Service Info')}</h3>
                    <div className='space-y-2 text-sm'>
                      <div className='flex justify-between'><span className='text-muted-foreground'>{t('Short Code')}</span><span>{service?.short_code}</span></div>
                      <div className='flex justify-between'><span className='text-muted-foreground'>{t('Tier')}</span><span>{service?.tier?.toUpperCase()}</span></div>
                      <div className='flex justify-between'><span className='text-muted-foreground'>{t('Storage')}</span><span>{service?.storage_used}/{service?.storage_max}MB</span></div>
                      <div className='flex justify-between'><span className='text-muted-foreground'>{t('Daily Cost')}</span><span>{service?.daily_cost || 0}</span></div>
                    </div>
                    <div className='mt-4 bg-muted h-2 w-full rounded-full overflow-hidden'>
                      <div className='bg-primary h-full rounded-full' style={{width: Math.min(100, ((service?.storage_used||0)/(service?.storage_max||1))*100)+'%'}} />
                    </div>
                  </div>
                </CardStaggerItem>
              </CardStaggerContainer>

              <CardStaggerContainer>
                <CardStaggerItem>
                  <div className='bg-card rounded-lg border'>
                    <div className='border-b px-5 py-3 flex items-center justify-between'>
                      <span className='text-sm font-semibold'>{t('Current Files')} ({fileList.length})</span>
                      <span className='text-muted-foreground text-xs'>{totalSizeBytes > 1024*1024 ? (totalSizeBytes/1024/1024).toFixed(1)+'MB' : (totalSizeBytes/1024).toFixed(0)+'KB'}</span>
                    </div>
                    {filesLoading ? <div className='flex justify-center p-8'><Loader2 className='size-5 animate-spin' /></div>
                    : fileList.length === 0 ? <div className='flex flex-col items-center p-8 text-center'><Cloud className='size-8 text-muted-foreground/30' /><p className='text-muted-foreground mt-2 text-sm'>{t('No files yet')}</p></div>
                    : <div className='divide-border/60 divide-y'>{fileList.map((f: any) => (
                        <div key={f.path} className='flex items-center justify-between px-5 py-2.5 hover:bg-muted/50 transition-colors'>
                          <div className='flex items-center gap-2.5 min-w-0'>
                            <FileText className='size-4 shrink-0 text-muted-foreground/60' />
                            <span className='truncate text-sm'>{f.path}</span>
                            <span className='text-muted-foreground shrink-0 text-xs'>{f.size > 1024 ? (f.size/1024).toFixed(0)+'KB' : f.size+'B'}</span>
                          </div>
                          <Button variant='ghost' size='sm' onClick={() => handleDeleteFile(f.path)} className='text-red-500 shrink-0'><Trash2 className='size-3.5' /></Button>
                        </div>
                      ))}</div>}
                  </div>
                </CardStaggerItem>
              </CardStaggerContainer>
            </div>
          )}

          {activeTab === 'builds' && (
            <div className='space-y-4'>
              <CardStaggerContainer>
                <CardStaggerItem>
                  <div className='bg-card border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors hover:border-primary/50 hover:bg-primary/5' onClick={() => fileInputRef.current?.click()}>
                    <input ref={fileInputRef} type='file' accept='.zip' className='hidden' onChange={handleUpload} />
                    {uploading ? <Loader2 className='mx-auto size-8 animate-spin text-muted-foreground' /> : <Upload className='mx-auto size-8 text-muted-foreground' />}
                    <p className='mt-2 text-sm font-medium'>{uploading ? t('Uploading...') : t('Click to upload ZIP')}</p>
                    <p className='text-muted-foreground mt-1 text-xs'>{t('Uploading will replace all existing files.')}</p>
                  </div>
                </CardStaggerItem>
              </CardStaggerContainer>

              <CardStaggerContainer>
                <CardStaggerItem>
                  <div className='bg-card rounded-lg border'>
                    <div className='border-b px-5 py-3'>
                      <span className='text-sm font-semibold'>{t('Deployment History')}</span>
                    </div>
                    {service?.last_deploy ? (
                      <div className='p-5 flex items-center gap-3 text-sm'>
                        <div className='bg-primary/10 flex size-10 items-center justify-center rounded-xl'><Upload className='size-5 text-primary' /></div>
                        <div>
                          <p className='font-medium'>{t('Last deployment')}</p>
                          <p className='text-muted-foreground text-xs mt-0.5'>{new Date(service.last_deploy * 1000).toLocaleString()}</p>
                        </div>
                      </div>
                    ) : (
                      <div className='flex flex-col items-center p-8 text-center'>
                        <Cloud className='size-8 text-muted-foreground/30' />
                        <p className='text-muted-foreground mt-2 text-sm'>{t('No deployments yet')}</p>
                      </div>
                    )}
                  </div>
                </CardStaggerItem>
              </CardStaggerContainer>
            </div>
          )}{activeTab === 'access' && (
            <CardStaggerContainer>
              <CardStaggerItem>
                <div className='bg-card rounded-lg border p-6'>
                  <h3 className='text-sm font-semibold mb-4'>{t('Access URL')}</h3>
                  {service?.short_code ? (
                    <div className='space-y-4'>
                      <div className='bg-muted/50 rounded-lg p-4'>
                        <label className='text-xs text-muted-foreground'>{t('Your site is accessible at')}</label>
                        <div className='mt-1 flex items-center gap-2'>
                          <code className='flex-1 rounded border bg-background px-3 py-2 text-sm font-mono'>https://passnux.com/s/?code={service.short_code}</code>
                          <Button variant='outline' size='sm' onClick={() => {navigator.clipboard.writeText('https://passnux.com/s/?code='+service.short_code); toast.success(t('Copied'))}}>
                            <Copy className='size-4' />
                          </Button>
                        </div>
                      </div>
                      <p className='text-muted-foreground text-xs'>{t('Upload an index.html file, then visit the URL above.')}</p>
                    </div>
                  ) : <p className='text-muted-foreground text-sm'>{t('Service not found')}</p>}
                </div>
              </CardStaggerItem>
            </CardStaggerContainer>
          )}

          {activeTab === 'settings' && (
            <CardStaggerContainer>
              <CardStaggerItem>
                <div className='bg-card rounded-lg border p-6'>
                  <h3 className='text-sm font-semibold mb-4'>{t('Settings')}</h3>
                  <div className='rounded-lg border p-4 flex items-center justify-between'>
                    <div><p className='text-sm font-medium'>{t('Delete Service')}</p><p className='text-muted-foreground text-xs mt-0.5'>{t('Permanently delete this service and all its files.')}</p></div>
                    <Button variant='destructive' size='sm' onClick={handleDeleteService}>{t('Delete')}</Button>
                  </div>
                </div>
              </CardStaggerItem>
            </CardStaggerContainer>
          )}
        </div>
      </div>
    </Main>
  )
}
