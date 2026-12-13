import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/db'
import { LOCAL_PLAYER_ID } from '../../db/types'
import { useI18n } from '../../i18n'

export function RewardsPage() {
  const { t, lang } = useI18n()
  const player = useLiveQuery(() => db.players.get(LOCAL_PLAYER_ID))
  const txs = useLiveQuery(
    () => db.walletTx.orderBy('createdAt').reverse().limit(50).toArray(),
    [],
    []
  )

  return (
    <>
      <h1 className="page-title">{t('rewards.title')}</h1>
      <div className="card">
        <div className="stat-label">{t('rewards.balance')}</div>
        <div className="stat-value" style={{ fontSize: 34, color: 'var(--gold)' }}>
          🪙 {(player?.coins ?? 0).toLocaleString(lang)}
        </div>
      </div>

      <h2 className="card-title">{t('rewards.history')}</h2>
      {txs.length === 0 ? (
        <div className="list-empty">{t('rewards.empty')}</div>
      ) : (
        txs.map((tx) => (
          <div className="tile" key={tx.id}>
            <span className="tile-icon" aria-hidden>
              {tx.kind === 'earn' ? '➕' : '➖'}
            </span>
            <span className="tile-body">
              <div className="tile-name">{tx.reason}</div>
              <div className="tile-desc">
                {new Date(tx.createdAt).toLocaleString(lang)} ·{' '}
                {tx.gameId ?? '—'}
              </div>
            </span>
            <span
              className="chip"
              style={{
                color: tx.kind === 'earn' ? 'var(--good)' : 'var(--bad)'
              }}
            >
              {tx.kind === 'earn' ? '+' : '−'}
              {tx.amount} 🪙
            </span>
          </div>
        ))
      )}
    </>
  )
}
