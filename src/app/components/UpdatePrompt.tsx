import { useEffect, useRef, useState } from 'react'
import { registerSW } from 'virtual:pwa-register'
import { useI18n } from '../../i18n'

export function UpdatePrompt() {
  const { t } = useI18n()
  const [needRefresh, setNeedRefresh] = useState(false)
  const [closed, setClosed] = useState(false)
  const updateRef = useRef<(reloadPage?: boolean) => Promise<void>>(
    () => Promise.resolve()
  )

  useEffect(() => {
    updateRef.current = registerSW({
      immediate: true,
      onNeedRefresh: () => setNeedRefresh(true)
    })
  }, [])

  if (!needRefresh || closed) return null

  return (
    <div className="update-banner" role="alert" data-testid="update-banner">
      <div className="update-text">
        <strong>{t('update.title')}</strong>
        <span>{t('update.body')}</span>
      </div>
      <button
        className="btn btn-primary update-cta"
        onClick={() => void updateRef.current(true)}
      >
        {t('update.action')}
      </button>
      <button
        type="button"
        className="update-close"
        aria-label={t('update.close')}
        onClick={() => setClosed(true)}
      >
        ✕
      </button>
    </div>
  )
}
