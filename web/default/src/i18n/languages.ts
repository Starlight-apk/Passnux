export const INTERFACE_LANGUAGE_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'zh', label: '中文' },
] as const

export type InterfaceLanguageCode = 'en' | 'zh'

export function normalizeInterfaceLanguage(value?: string | null): string {
  if (value === 'zh' || value?.startsWith('zh-')) return 'zh'
  return 'en'
}
