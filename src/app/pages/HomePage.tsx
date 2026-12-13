import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/db'
import { LOCAL_PLAYER_ID } from '../../db/types'
import { useI18n } from '../../i18n'
import { navigate } from '../router'
import { GAMES } from '../../games/registry'
import { xpForLevel } from '../../platform/profile'

export function HomePage() {
  const { t, lang } = useI18n()
  const player = useLiveQuery(() => db.players.get(LOCAL_PLAYER_ID))
  const unlockedCount = GAMES.filter((g) => g.status === 'active').length

  if (!player) return null
  const xpNeed = xpForLevel(player.level)
  const xpPct = Math.min(100, Math.round((player.xp / xpNeed) * 100))

  return (
    <>
      <div className="hero">
        <h1 className="hero-title">
          {t('home.hello')}, {player.name} {player.avatar}
        </h1>
        <p className="hero-sub">
          {t('profile.level')} {player.level} · {t('profile.xp')} {player.xp}/{xpNeed}
        </p>
        <div className="progress-track" aria-label={t('profile.xp')}>
          <div className="progress-fill" style={{ width: `${xpPct}%` }} />
        </div>
      </div>

      <button className="tile" onClick={() => navigate('/basketball')}>
        <span className="tile-icon" aria-hidden>
          🏀
        </span>
        <span className="tile-body">
          <div className="tile-name">{t('home.playBasketball')}</div>
          <div className="tile-desc">{t('home.playBasketballDesc')}</div>
        </span>
        <span className="chip chip-good">{t('games.playNow')}</span>
      </button>

      <div className="grid-2">
        <div className="stat">
          <div className="stat-label">{t('home.coins')}</div>
          <div className="stat-value">🪙 {player.coins.toLocaleString(lang)}</div>
        </div>
        <div className="stat">
          <div className="stat-label">{t('home.games')}</div>
          <div className="stat-value">
            {unlockedCount}/{GAMES.length}
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 12 }}>
        <button className="btn" onClick={() => navigate('/achievements')}>
          🏅 {t('home.achievements')}
        </button>
        <button className="btn" onClick={() => navigate('/rewards')}>
          💰 {t('home.rewards')}
        </button>
      </div>
    </>
  )
}
