import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { db } from '../db/db'
import type { Lang } from './dictionaries'
import { translate } from './dictionaries'

interface I18nContextValue {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (key: string, params?: Record<string, string | number>) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('vi')

  useEffect(() => {
    let alive = true
    db.settings
      .get('language')
      .then((row) => {
        if (alive && row && (row.value === 'vi' || row.value === 'en')) {
          setLangState(row.value)
        }
      })
      .catch(() => undefined)
    return () => {
      alive = false
    }
  }, [])

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    void db.settings.put({ key: 'language', value: next })
  }, [])

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => translate(lang, key, params),
    [lang]
  )

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}
