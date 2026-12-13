import { useI18n } from '../../i18n'

const MODES = [
  { id: 'campaign', icon: '🗺️', titleKey: 'basketball.mode.campaign', descKey: 'basketball.mode.campaignDesc', phase: 'P06' },
  { id: 'time-attack', icon: '⏱️', titleKey: 'basketball.mode.timeAttack', descKey: 'basketball.mode.timeAttackDesc', phase: 'P06' },
  { id: 'endless', icon: '♾️', titleKey: 'basketball.mode.endless', descKey: 'basketball.mode.endlessDesc', phase: 'P06' }
] as const

export function BasketballPage() {
  const { t } = useI18n()
  return (
    <>
      <div className="hero" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 64 }} aria-hidden>
          🏀
        </div>
        <h1 className="hero-title">{t('basketball.title')}</h1>
        <p className="hero-sub">{t('basketball.sub')}</p>
      </div>

      <h2 className="card-title">{t('basketball.modes')}</h2>
      {MODES.map((mode) => (
        <div className="tile" key={mode.id} data-testid={`mode-${mode.id}`}>
          <span className="tile-icon" aria-hidden>
            {mode.icon}
          </span>
          <span className="tile-body">
            <div className="tile-name">{t(mode.titleKey) === mode.titleKey ? mode.id : t(mode.titleKey)}</div>
            <div className="tile-desc">
              {t(mode.descKey) === mode.descKey ? '' : t(mode.descKey)}
            </div>
          </span>
          <span className="chip">{t('common.inPhase', { phase: mode.phase })}</span>
        </div>
      ))}

      <p className="section-note">{t('basketball.statusNote')}</p>
    </>
  )
}

export function LevelSelectPage({ mode }: { mode: string }) {
  const { t } = useI18n()
  return (
    <>
      <h1 className="page-title">{t('levels.title')}</h1>
      <p className="page-sub">{mode}</p>
      <p className="section-note">{t('basketball.statusNote')}</p>
    </>
  )
}

export function GameplayPage({ mode, levelParam }: { mode: string; levelParam?: string }) {
  const { t } = useI18n()
  void levelParam
  return (
    <>
      <h1 className="page-title">
        {t('basketball.title')} — {mode}
      </h1>
      <p className="section-note">{t('basketball.statusNote')}</p>
      <div
        data-testid="game-host"
        style={{
          aspectRatio: '9 / 14',
          borderRadius: 'var(--radius-l)',
          background: 'var(--bg-subtle)',
          border: '1px dashed var(--line)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-3)'
        }}
      >
        Phaser 4 · P04
      </div>
    </>
  )
}

export function ResultPage() {
  const { t } = useI18n()
  return (
    <>
      <h1 className="page-title">{t('result.title')}</h1>
      <div className="list-empty">{t('result.empty')}</div>
    </>
  )
}
