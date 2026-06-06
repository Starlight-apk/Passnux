import { useTranslation } from 'react-i18next'
import { AnimateInView } from '@/components/animate-in-view'

export function Comparison() {
  const { t } = useTranslation()

  const pros = [
    { titleKey: '完全开源', descKey: '基于 New-API（AGPL v3），完整源码开放下载' },
    { titleKey: '前端精良', descKey: '简约商业风，全屏 Hero，Q 弹动画' },
    { titleKey: '部署简单', descKey: '2h2g 小鸡就能跑，Go 单文件部署，SQLite 零配置' },
    { titleKey: '域名可信', descKey: '.com 域名，隐私政策、用户协议、关于页面齐全' },
    { titleKey: '持续更新', descKey: '紧随上游 New-API 更新，持续合并新功能' },
  ]

  const cons = [
    { titleKey: '服务器有限', descKey: '2h2g 配置，高并发场景可能力不从心' },
    { titleKey: '人手不足', descKey: '只有两人运维，突发问题响应可能不够及时' },
    { titleKey: '功能取舍', descKey: '去掉了暗色模式等部分功能，可能不满足所有人的偏好' },
    { titleKey: '依赖上游', descKey: '后端核心依赖 New-API，上游变动可能影响稳定性' },
    { titleKey: '响应偏差', descKey: '该网站的所有响应可能出现偏差，目前有一些严重' },
  ]

  return (
    <section className='relative z-10 px-6 py-16 md:py-20'>
      <div className='mx-auto max-w-6xl'>
        <AnimateInView className='mb-12 text-center'>
          <p className='text-muted-foreground mb-3 text-xs font-medium tracking-widest uppercase'>
            {t('Honest Comparison')}
          </p>
          <h2 className='text-2xl font-bold tracking-tight md:text-3xl'>
            {t('Passnux vs {{other}}', { other: '其他' })}
          </h2>
        </AnimateInView>

        <div className='grid gap-8 md:grid-cols-2 md:gap-12'>
          <AnimateInView animation='fade-up'>
            <div className='rounded-xl border border-emerald-500/10 bg-emerald-500/[0.02] p-6 md:p-8'>
              <div className='mb-6 flex items-center gap-3'>
                <div className='flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500 text-sm'>✓</div>
                <h3 className='text-lg font-semibold text-emerald-500'>{t('优势')}</h3>
              </div>
              <div className='space-y-5'>
                {pros.map((item, i) => (
                  <div key={i} className='flex gap-3'>
                    <div className='mt-0.5 size-1.5 shrink-0 rounded-full bg-emerald-500/40' />
                    <div>
                      <div className='text-sm font-medium'>{t(item.titleKey)}</div>
                      <div className='text-muted-foreground text-xs leading-relaxed'>{t(item.descKey)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </AnimateInView>

          <AnimateInView animation='fade-up' delay={150}>
            <div className='rounded-xl border border-red-500/10 bg-red-500/[0.02] p-6 md:p-8'>
              <div className='mb-6 flex items-center gap-3'>
                <div className='flex size-8 items-center justify-center rounded-lg bg-red-500/10 text-red-500 text-sm'>✕</div>
                <h3 className='text-lg font-semibold text-red-500'>{t('劣势')}</h3>
              </div>
              <div className='space-y-5'>
                {cons.map((item, i) => (
                  <div key={i} className='flex gap-3'>
                    <div className='mt-0.5 size-1.5 shrink-0 rounded-full bg-red-500/40' />
                    <div>
                      <div className='text-sm font-medium'>{t(item.titleKey)}</div>
                      <div className='text-muted-foreground text-xs leading-relaxed'>{t(item.descKey)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </AnimateInView>
        </div>
      </div>
    </section>
  )
}
