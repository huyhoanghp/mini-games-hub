import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/db'
import { LOCAL_PLAYER_ID } from '../../db/types'
import { useI18n } from '../../i18n'
import { navigate } from '../router'
import { useToast } from '../components/Toast'
import { xpForLevel } from '../../platform/profile'
import { ACHIEVEMENTS } from '../../platform/achievements/defs'

export function ProfilePage() {
  const { t, lang } = useI18n()
  const { toast } = useToast()
  const player = useLiveQuery(() => db.players.get(LOCAL_PLAYER_ID))
  const achievements = useLiveQuery(() => db.achievements.toArray())
  const [nameDraft, setNameDraft] = useState<string | null>(null)

  if (!player) return null
  const name = nameDraft ?? player.name
  const xpNeed = xpForLevel(player.level)
  const unlocked = (achievements ?? []).filter((a) => a.unlockedAt !== null).length

  return (
    <>
      <h1 className="page-title">{t('profile.title')}</h1>

      <div className="card">
        <div className="field-label">{t('profile.name')}</div>
        <div className="row">
          <input
            className="input"
            value={name}
            maxLength={24}
            onChange={(e) => setNameDraft(e.target.value)}
            aria-label={t('profile.name')}
          />
          <button
            className="btn btn-primary"
            onClick={async () => {
              await db.players.update(LOCAL_PLAYER_ID, { name: name.trim() || 'Player' })
              setNameDraft(null)
              toast(t('settings.saved'))
            }}
          >
            {t('profile.save')}
          </button>
        </div>
        <div style={{ marginTop: 12 }} className="row row-between">
          <span className="chip chip-gold">
            {t('profile.level')} {player.level}
          </span>
          <span className="chip">
            {t('profile.joined')} {new Date(player.joinedAt).toLocaleDateString(lang)}
          </span>
        </div>
        <div style={{ marginTop: 10 }}>
          <div className="row row-between" style={{ fontSize: 13, color: 'var(--text-2)' }}>
            <span>{t('profile.xp')}</span>
            <span>
              {player.xp}/{xpNeed}
            </span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${Math.min(100, (player.xp / xpNeed) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">{t('profile.stats')}</h2>
        <div className="grid-2">
          <div className="stat">
            <div className="stat-label">{t('profile.stat.games')}</div>
            <div className="stat-value">{player.stats.gamesPlayed}</div>
          </div>
          <div className="stat">
            <div className="stat-label">{t('profile.stat.time')}</div>
            <div className="stat-value">
              {Math.floor(player.stats.playSeconds / 60)}m
            </div>
          </div>
          <div className="stat">
            <div className="stat-label">{t('profile.stat.shots')}</div>
            <div className="stat-value">{player.stats.shotsTaken}</div>
          </div>
          <div className="stat">
            <div className="stat-label">{t('profile.stat.made')}</div>
            <div className="stat-value">{player.stats.shotsMade}</div>
          </div>
        </div>
      </div>

      <button className="tile" onClick={() => navigate('/achievements')}>
        <span className="tile-icon" aria-hidden>
          🏅
        </span>
        <span className="tile-body">
          <div className="tile-name">{t('profile.achievements')}</div>
          <div className="tile-desc">
            {unlocked}/{ACHIEVEMENTS.length}
          </div>
        </span>
        <span className="chip">›</span>
      </button>
    </>
  )
}
