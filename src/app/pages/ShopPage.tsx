import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/db'
import { LOCAL_PLAYER_ID } from '../../db/types'
import { useI18n } from '../../i18n'
import { BALL_SKINS } from '../../platform/inventory/skins'

function SkinSwatch({ a, b }: { a: string; b: string }) {
  return (
    <span
      aria-hidden
      style={{
        width: 42,
        height: 42,
        borderRadius: '50%',
        flex: 'none',
        background: `radial-gradient(circle at 32% 30%, ${a}, ${b})`,
        border: '2px solid var(--line)'
      }}
    />
  )
}

export function ShopPage() {
  const { t } = useI18n()
  const owned = useLiveQuery(
    async () =>
      new Set((await db.inventory.toArray()).filter((i) => i.owned).map((i) => i.id)),
    [],
    undefined
  )
  const player = useLiveQuery(() => db.players.get(LOCAL_PLAYER_ID))

  return (
    <>
      <h1 className="page-title">{t('shop.title')}</h1>
      <p className="page-sub">
        {t('shop.sub')} · 🪙 {player?.coins ?? 0}
      </p>
      {BALL_SKINS.map((skin) => {
        const isOwned = owned?.has(skin.id) ?? false
        return (
          <div className="tile" key={skin.id} data-testid={`skin-${skin.id}`}>
            <SkinSwatch a={skin.colorA} b={skin.colorB} />
            <span className="tile-body">
              <div className="tile-name">
                {t(skin.nameKey) === skin.nameKey ? skin.nameFallback : t(skin.nameKey)}
              </div>
              <div className="tile-desc">
                {skin.price > 0 ? `🪙 ${skin.price}` : t('shop.free')}
              </div>
            </span>
            {isOwned ? (
              <span className="chip chip-good">{t('shop.owned')}</span>
            ) : (
              <span className="chip">{t('shop.lockedPhase')}</span>
            )}
          </div>
        )
      })}
      <p className="section-note">{t('shop.sub')}</p>
    </>
  )
}
