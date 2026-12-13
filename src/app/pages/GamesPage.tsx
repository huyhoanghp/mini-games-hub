import { useI18n } from '../../i18n'
import { GAMES } from '../../games/registry'
import { navigate } from '../router'

export function GamesPage() {
  const { t } = useI18n()
  return (
    <>
      <h1 className="page-title">{t('games.title')}</h1>
      <p className="page-sub">{t('games.sub')}</p>
      {GAMES.map((game) => {
        const active = game.status === 'active'
        return (
          <button
            key={game.id}
            className="tile"
            disabled={!active}
            onClick={() => active && navigate(game.hubPath!)}
            data-testid={`game-${game.id}`}
          >
            <span className="tile-icon" aria-hidden>
              {game.icon}
            </span>
            <span className="tile-body">
              <div className="tile-name">{t(game.nameKey) === game.nameKey ? game.nameFallback : t(game.nameKey)}</div>
              <div className="tile-desc">
                {t(game.descKey) === game.descKey ? game.descFallback : t(game.descKey)}
              </div>
            </span>
            {active ? (
              <span className="chip chip-good">{t('games.playNow')}</span>
            ) : (
              <span className="chip">{t('games.comingSoon')}</span>
            )}
          </button>
        )
      })}
      <p className="section-note">{t('games.phaseNote')}</p>
    </>
  )
}
