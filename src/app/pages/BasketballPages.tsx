import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../../i18n'
import { navigate } from '../router'

const MODES = [
  { id: 'campaign', icon: '🗺️', titleKey: 'basketball.mode.campaign', descKey: 'basketball.mode.campaignDesc', phase: 'P06', playable: false },
  { id: 'time-attack', icon: '⏱️', titleKey: 'basketball.mode.timeAttack', descKey: 'basketball.mode.timeAttackDesc', phase: 'P06', playable: false },
  { id: 'endless', icon: '♾️', titleKey: 'basketball.mode.endless', descKey: 'basketball.mode.endlessDesc', phase: 'P06', playable: true }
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
        <div
          className={`tile ${mode.playable ? 'tile-active' : ''}`}
          key={mode.id}
          data-testid={`mode-${mode.id}`}
          role={mode.playable ? 'button' : undefined}
          onClick={mode.playable ? () => navigate(`/basketball/play/${mode.id}`) : undefined}
        >
          <span className="tile-icon" aria-hidden>
            {mode.icon}
          </span>
          <span className="tile-body">
            <div className="tile-name">{t(mode.titleKey) === mode.titleKey ? mode.id : t(mode.titleKey)}</div>
            <div className="tile-desc">
              {t(mode.descKey) === mode.descKey ? '' : t(mode.descKey)}
            </div>
          </span>
          <span className={`chip ${mode.playable ? 'chip-good' : ''}`}>
            {mode.playable ? t('basketball.play') : t('common.inPhase', { phase: mode.phase })}
          </span>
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
  const hostRef = useRef<HTMLDivElement>(null)
  const instanceRef = useRef<{ destroy: () => Promise<void> | void; pause?: () => void; resume?: () => void } | null>(null)
  const [stats, setStats] = useState({ score: 0, shots: 0, made: 0 })
  const [paused, setPaused] = useState(false)
  const playable = mode === 'endless'

  useEffect(() => {
    if (!playable) return
    let cancelled = false
    void import('../../games/basketball/BasketballGame').then(
      ({ createBasketballInstance }) => {
        if (cancelled || !hostRef.current) return
        instanceRef.current = createBasketballInstance(
          {
            mode,
            level: levelParam ? Number(levelParam) : null,
            container: hostRef.current
          },
          {
            swish: t('gameplay.outcome.swish'),
            made: t('gameplay.outcome.made'),
            miss: t('gameplay.outcome.miss')
          },
          { onStats: setStats }
        )
      }
    )
    return () => {
      cancelled = true
      void instanceRef.current?.destroy()
      instanceRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playable, mode, levelParam])

  const togglePause = (next: boolean) => {
    setPaused(next)
    if (next) instanceRef.current?.pause?.()
    else instanceRef.current?.resume?.()
  }

  if (!playable) {
    return (
      <>
        <h1 className="page-title">
          {t('basketball.title')} — {mode}
        </h1>
        <p className="section-note">{t('basketball.statusNote')}</p>
      </>
    )
  }

  return (
    <div className="gamepage">
      <div className="game-host" data-testid="game-host">
        <div className="game-hud" data-testid="game-hud">
          <span className="game-hud-item">
            {t('gameplay.hud.score')} <b data-testid="hud-score">{stats.score}</b>
          </span>
          <span className="game-hud-item">
            {t('gameplay.hud.shots')} <b data-testid="hud-shots">{stats.shots}</b>
          </span>
          <span className="game-hud-item">
            {t('gameplay.hud.made')} <b data-testid="hud-made">{stats.made}</b>
          </span>
          <button
            type="button"
            className="game-pause-btn"
            data-testid="btn-pause"
            aria-label={t('gameplay.pause')}
            onClick={() => togglePause(true)}
          >
            ⏸
          </button>
        </div>
        <div ref={hostRef} className="game-canvas-host" />
        {paused && (
          <div className="game-pause-overlay" data-testid="pause-overlay">
            <div className="game-pause-card">
              <div className="game-pause-title">{t('gameplay.paused')}</div>
              <button className="btn btn-primary btn-block" data-testid="btn-resume" onClick={() => togglePause(false)}>
                ▶ {t('gameplay.resume')}
              </button>
              <button className="btn btn-block" onClick={() => navigate('/basketball')}>
                {t('gameplay.exit')}
              </button>
            </div>
          </div>
        )}
      </div>
      <p className="section-note game-hint">{t('gameplay.hint')}</p>
    </div>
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
