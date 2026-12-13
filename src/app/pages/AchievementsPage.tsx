import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/db'
import { useI18n } from '../../i18n'
import { ACHIEVEMENTS } from '../../platform/achievements/defs'

export function AchievementsPage() {
  const { t, lang } = useI18n()
  const records = useLiveQuery(() => db.achievements.toArray(), [], [])

  return (
    <>
      <h1 className="page-title">{t('achievements.title')}</h1>
      <p className="page-sub">{t('achievements.sub')}</p>
      {ACHIEVEMENTS.map((def) => {
        const rec = records.find((r) => r.id === def.id)
        const unlocked = rec?.unlockedAt != null
        return (
          <div className="tile" key={def.id} data-testid={`ach-${def.id}`}>
            <span className="tile-icon" aria-hidden style={{ filter: unlocked ? 'none' : 'grayscale(1)', opacity: unlocked ? 1 : 0.45 }}>
              {def.icon}
            </span>
            <span className="tile-body">
              <div className="tile-name">
                {t(def.titleKey) === def.titleKey ? def.id : t(def.titleKey)}
              </div>
              <div className="tile-desc">
                {t(def.descKey) === def.descKey ? def.goal : t(def.descKey)}
              </div>
            </span>
            {unlocked ? (
              <span className="chip chip-good">
                {t('achievements.unlockedAt')}{' '}
                {new Date(rec!.unlockedAt!).toLocaleDateString(lang)}
              </span>
            ) : (
              <span className="chip">{t('achievements.locked')}</span>
            )}
          </div>
        )
      })}
    </>
  )
}
