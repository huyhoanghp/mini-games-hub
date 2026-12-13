import { useI18n } from '../../i18n'

export function ComingSoon({ phase }: { phase: string }) {
  const { t } = useI18n()
  return (
    <div className="card">
      <div className="list-empty">
        <div style={{ fontSize: 40, marginBottom: 8 }}>🚧</div>
        {t('common.inPhase', { phase })}
      </div>
    </div>
  )
}
