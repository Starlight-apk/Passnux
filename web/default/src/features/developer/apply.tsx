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
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle, ChevronRight, Send, Terminal, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { Main } from '@/components/layout'
import { Button } from '@/components/ui/button'
import { CardStaggerContainer, CardStaggerItem } from '@/components/page-transition'
import { Badge } from '@/components/ui/badge'

type PageState = 'welcome' | 'select-role' | 'quiz' | 'fake-error' | 'submitted' | 'approved' | 'rejected'

const STEPS = ['select-role', 'quiz', 'fake-error'] as const

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <Main>
      <div className='min-h-0 flex-1 overflow-auto px-3 py-3 sm:px-4 sm:py-6'>
        <div className='mx-auto flex max-w-2xl flex-col gap-4 sm:gap-6'>{children}</div>
      </div>
    </Main>
  )
}

function StatusCard({ icon: Icon, title, children, iconColor }: {
  icon: typeof CheckCircle; title: string; children?: React.ReactNode; iconColor: string
}) {
  return (
    <CardStaggerContainer>
      <CardStaggerItem>
        <div className='bg-card overflow-hidden rounded-lg border'>
          <div className='flex flex-col items-center px-6 py-12 text-center sm:px-10'>
            <div className={`flex size-14 items-center justify-center rounded-2xl ${iconColor}/10`}>
              <Icon className={`size-7 ${iconColor}`} />
            </div>
            <h2 className='mt-4 text-xl font-bold tracking-tight'>{title}</h2>
            {children}
          </div>
        </div>
      </CardStaggerItem>
    </CardStaggerContainer>
  )
}

function StepIndicator({ current }: { current: PageState }) {
  const { t } = useTranslation()
  const currentIdx = STEPS.indexOf(current as any)
  if (currentIdx < 0) return null
  return (
    <div className='bg-card rounded-lg border px-5 py-3'>
      <div className='flex items-center justify-between'>
        {STEPS.map((step, i) => (
          <div key={step} className='flex items-center gap-2'>
            <div className={`flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
              i <= currentIdx ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
            }`}>{i + 1}</div>
            <span className={`hidden text-xs font-medium sm:block ${i <= currentIdx ? 'text-foreground' : 'text-muted-foreground'}`}>
              {i === 0 ? t('Direction') : i === 1 ? t('Challenge') : t('Verification')}
            </span>
            {i < STEPS.length - 1 && <ChevronRight className='text-muted-foreground/30 mx-1 size-3.5' />}
          </div>
        ))}
      </div>
    </div>
  )
}

export function DeveloperApply() {
  const { t } = useTranslation()
  const [pageState, setPageState] = useState<PageState>('welcome')
  const [desiredRole, setDesiredRole] = useState<'frontend' | 'backend' | ''>('')
  const [questions, setQuestions] = useState<any[]>([])
  const [answers, setAnswers] = useState<string[]>([])
  const [fakeError, setFakeError] = useState('')
  const [applicationData, setApplicationData] = useState<any>(null)

  const { data: myAppData, refetch: refetchApp } = useQuery({
    queryKey: ['my-developer-application'],
    queryFn: () => api.get('/api/user/developer/my-application').then(r => r.data),
  })

  useEffect(() => {
    if (myAppData?.data) {
      const app = myAppData.data
      setApplicationData(app)
      if (app.status === 1) setPageState('submitted')
      else if (app.status === 2) setPageState('approved')
      else if (app.status === 3) setPageState('rejected')
    }
  }, [myAppData])

  const handleSelectRole = useCallback(async () => {
    if (!desiredRole) return
    try {
      const res = await api.get(`/api/user/developer/challenge?role=${desiredRole}`)
      setQuestions(res.data.data.questions)
      setAnswers(new Array(res.data.data.questions.length).fill(''))
      setPageState('quiz')
    } catch { toast.error(t('Failed to load challenge')) }
  }, [desiredRole, t])

  const handleSubmitAnswers = useCallback(async () => {
    try {
      const res = await api.post('/api/user/developer/answers', { role: desiredRole, answers })
      setFakeError(res.data.data.fake_error)
      setPageState('fake-error')
    } catch { toast.error(t('Failed to submit answers')) }
  }, [desiredRole, answers, t])

  if (pageState === 'submitted' && applicationData) {
    return (
      <PageShell>
        <StatusCard icon={Send} title={t('Application Submitted')} iconColor='text-blue-500'>
          <p className='text-muted-foreground mt-2 text-sm leading-relaxed'>{t('Your application is pending approval. Please do not resubmit.')}</p>
        </StatusCard>
      </PageShell>
    )
  }
  if (pageState === 'approved') {
    return (
      <PageShell>
        <StatusCard icon={CheckCircle} title={t('Application Approved')} iconColor='text-emerald-500'>
          <p className='text-muted-foreground mt-2 text-sm leading-relaxed'>{t('Your application has been approved. You are now a developer.')}</p>
          {applicationData?.reviewer_name && (
            <p className='text-muted-foreground mt-1 text-xs'>{t('Approved by')}: <span className='font-medium text-foreground'>{applicationData.reviewer_name}</span></p>
          )}
        </StatusCard>
      </PageShell>
    )
  }
  if (pageState === 'rejected') {
    return (
      <PageShell>
        <StatusCard icon={XCircle} title={t('Application Rejected')} iconColor='text-red-500'>
          {applicationData?.reject_reason && (
            <div className='bg-muted/50 mt-4 w-full rounded-lg border p-4 text-left text-sm'>
              <p className='text-muted-foreground font-medium'>{t('Reason')}</p>
              <p className='text-foreground mt-1'>{applicationData.reject_reason}</p>
            </div>
          )}
        </StatusCard>
      </PageShell>
    )
  }

  return (
    <PageShell>
      {/* 欢迎页 */}
      {pageState === 'welcome' && (
        <CardStaggerContainer>
          <CardStaggerItem>
            <div className='bg-card overflow-hidden rounded-lg border'>
              <div className='border-b bg-gradient-to-r from-blue-500/5 via-violet-500/5 to-purple-500/5 px-6 py-10 text-center'>
                <h2 className='text-2xl font-bold tracking-tight'>{t('Apply for Developer')}</h2>
                <p className='text-muted-foreground mt-2 text-sm max-w-md mx-auto'>{t('Unlock advanced features by becoming a developer. A challenge awaits you.')}</p>
              </div>
              <div className='px-6 py-5'>
                <Button onClick={() => setPageState('select-role')} className='w-full' size='lg'>
                  {t('I want to apply')}
                  <ChevronRight className='ml-1 size-4' />
                </Button>
              </div>
            </div>
          </CardStaggerItem>
        </CardStaggerContainer>
      )}

      {/* 步骤指示器 */}
      {pageState !== 'welcome' && !['submitted', 'approved', 'rejected'].includes(pageState) && <StepIndicator current={pageState} />}

      {/* 选择方向 */}
      {pageState === 'select-role' && (
        <CardStaggerContainer>
          <CardStaggerItem>
            <div className='bg-card overflow-hidden rounded-lg border'>
              <div className='border-b px-6 py-4'>
                <h2 className='text-base font-bold'>{t('Choose your direction')}</h2>
              </div>
              <div className='p-6 space-y-3'>
                {[
                  { value: 'frontend', label: t('Frontend Developer'), desc: 'Vite · TypeScript · React', color: 'from-blue-500/10 to-cyan-500/10' },
                  { value: 'backend', label: t('Backend Developer'), desc: 'Go · Gin · GORM', color: 'from-emerald-500/10 to-teal-500/10' },
                ].map((opt) => (
                  <button key={opt.value} type='button' onClick={() => setDesiredRole(opt.value as any)}
                    className={`relative flex items-center gap-4 w-full rounded-xl border bg-gradient-to-r p-4 text-left transition-all ${
                      desiredRole === opt.value ? 'border-foreground/30 bg-foreground/5 shadow-sm' : 'border-border/70 hover:border-border hover:shadow-sm'
                    }`}>
                    <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${opt.color}`}>
                      <span className='text-sm font-bold'>{opt.value === 'frontend' ? 'F' : 'B'}</span>
                    </div>
                    <div className='min-w-0 flex-1'>
                      <div className='text-sm font-semibold'>{opt.label}</div>
                      <div className='text-muted-foreground mt-0.5 text-xs'>{opt.desc}</div>
                    </div>
                    {desiredRole === opt.value && (
                      <div className='bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-full'>
                        <CheckCircle className='size-3.5' />
                      </div>
                    )}
                  </button>
                ))}
                <Button onClick={handleSelectRole} disabled={!desiredRole} className='w-full' size='lg'>
                  {t('Start Challenge')} <ChevronRight className='ml-1 size-4' />
                </Button>
              </div>
            </div>
          </CardStaggerItem>
        </CardStaggerContainer>
      )}

      {/* 答题 */}
      {pageState === 'quiz' && questions.length > 0 && (
        <CardStaggerContainer>
          <CardStaggerItem>
            <div className='bg-card overflow-hidden rounded-lg border'>
              <div className='border-b px-6 py-4'>
                <h2 className='text-base font-bold'>{t('Knowledge Challenge')}</h2>
                <p className='text-muted-foreground mt-0.5 text-sm'>{t('Answer the following 5 questions')}</p>
              </div>
              <div className='divide-border/60 divide-y'>
                {questions.map((q: any, qi: number) => (
                  <div key={qi} className='px-6 py-4'>
                    <div className='flex items-start gap-3'>
                      <Badge className='mt-0.5 shrink-0'>{qi + 1}</Badge>
                      <div className='min-w-0 flex-1'>
                        <p className='text-sm font-medium'>{q.q}</p>
                        <div className='mt-3 grid gap-2 sm:grid-cols-2'>
                          {(q.options || []).map((opt: string, oi: number) => {
                            const isSelected = answers[qi] === opt
                            return (
                              <button key={oi} type='button' onClick={() => {
                                const a = [...answers]; a[qi] = opt; setAnswers(a)
                              }}
                                className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-all ${
                                  isSelected ? 'border-foreground/30 bg-foreground/5 shadow-sm font-medium' : 'border-border/70 hover:border-border hover:bg-muted/50'
                                }`}>
                                <div className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
                                  isSelected ? 'border-foreground bg-foreground' : 'border-muted-foreground/30'
                                }`}>
                                  {isSelected && <div className='size-1.5 rounded-full bg-background' />}
                                </div>
                                <span className={isSelected ? '' : 'text-muted-foreground'}>{opt}</span>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className='border-t px-6 py-4'>
                <Button onClick={handleSubmitAnswers} disabled={answers.some(a => !a)} className='w-full' size='lg'>
                  {t('Submit Answers')}
                </Button>
              </div>
            </div>
          </CardStaggerItem>
        </CardStaggerContainer>
      )}

      {/* 假报错 */}
      {pageState === 'fake-error' && (
        <CardStaggerContainer>
          <CardStaggerItem>
            <div className='bg-card overflow-hidden rounded-lg border'>
              <div className='border-b bg-gradient-to-r from-red-500/5 via-orange-500/5 to-amber-500/5 px-6 py-4'>
                <div className='flex items-center gap-3'>
                  <div className='flex size-10 items-center justify-center rounded-xl bg-red-500/10'>
                    <AlertTriangle className='size-5 text-red-500' />
                  </div>
                  <div>
                    <h2 className='text-base font-bold'>{t('Build Error')}</h2>
                    <p className='text-muted-foreground mt-0.5 text-sm'>{t('An error occurred during build.')}</p>
                  </div>
                </div>
              </div>
              <div className='p-6 space-y-4'>
                <div className='bg-muted/80 overflow-hidden rounded-xl border'>
                  <div className='flex items-center gap-2 border-b bg-red-500/10 px-4 py-2.5'>
                    <Terminal className='size-4 text-red-500' />
                    <span className='text-xs font-semibold text-red-500'>Build Output</span>
                  </div>
                  <pre className='overflow-x-auto p-4 text-[11px] leading-relaxed whitespace-pre-wrap font-mono sm:text-xs'>{fakeError}</pre>
                </div>
              </div>
            </div>
          </CardStaggerItem>
        </CardStaggerContainer>
      )}
    </PageShell>
  )
}
