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
import { useTranslation } from 'react-i18next'
import { Sparkles, Camera, Ticket, UserPlus } from 'lucide-react'

const highlights = [
  {
    icon: Camera,
    titleKey: 'Avatar System',
    descKey: 'Support avatar upload with auto-compression, viewable in user management',
    color: 'text-violet-500',
    bgColor: 'bg-violet-500/10',
  },
  {
    icon: Ticket,
    titleKey: 'Hidden Redemption Codes',
    descKey: 'Special unlimited redemption codes, each user can redeem once',
    color: 'text-amber-500',
    bgColor: 'bg-amber-500/10',
  },
  {
    icon: UserPlus,
    titleKey: 'Apply for Developer',
    descKey: 'Eligible users can apply for the developer role to access advanced features',
    color: 'text-cyan-500',
    bgColor: 'bg-cyan-500/10',
  },
]

export function WhatsNewCard() {
  const { t } = useTranslation()

  return (
    <div className='bg-card overflow-hidden rounded-lg border'>
      <div className='border-b bg-gradient-to-r from-blue-500/5 via-violet-500/5 to-purple-500/5 p-5'>
        <div className='flex items-center gap-2'>
          <Sparkles className='size-4 text-blue-500' />
          <h3 className='text-sm font-semibold'>
            {t('Passnux Features')}
          </h3>
        </div>
        <p className='text-muted-foreground mt-1 text-xs'>
          {t('This site is based on New-API with additional enhancements')}
        </p>
      </div>
      <div className='grid grid-cols-1 divide-y sm:grid-cols-3 sm:divide-x sm:divide-y-0'>
        {highlights.map((item, i) => (
          <div
            key={i}
            className='flex flex-col items-center gap-2 px-5 py-6 text-center'
          >
            <div
              className={`${item.bgColor} ${item.color} flex size-10 items-center justify-center rounded-xl`}
            >
              <item.icon className='size-5' />
            </div>
            <div>
              <div className='text-sm font-medium'>{t(item.titleKey)}</div>
              <div className='text-muted-foreground mt-1 text-xs leading-relaxed'>
                {t(item.descKey)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
