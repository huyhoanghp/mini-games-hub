import { db } from '../db/db'
import { LOCAL_PLAYER_ID, type WalletTx } from '../db/types'

export class WalletError extends Error {
  code: 'INSUFFICIENT_FUNDS' | 'INVALID_AMOUNT' | 'DUPLICATE_REF'
  constructor(code: string) {
    super(code)
    this.code = code as WalletError['code']
  }
}

function txId(kind: 'earn' | 'spend', refId: string | null): string {
  return refId ? `${kind}:${refId}` : `${kind}:${crypto.randomUUID()}`
}

export async function getBalance(): Promise<number> {
  const player = await db.players.get(LOCAL_PLAYER_ID)
  return player?.coins ?? 0
}

export async function earnCoins(params: {
  amount: number
  reason: string
  gameId?: string | null
  refId?: string | null
}): Promise<WalletTx> {
  const { amount, reason, gameId = null, refId = null } = params
  if (!Number.isFinite(amount) || amount <= 0) throw new WalletError('INVALID_AMOUNT')
  const id = txId('earn', refId)
  const existing = await db.walletTx.get(id)
  if (existing) return existing
  return db.transaction('rw', db.players, db.walletTx, async () => {
    const player = await db.players.get(LOCAL_PLAYER_ID)
    if (!player) throw new WalletError('INVALID_AMOUNT')
    const balanceAfter = player.coins + amount
    await db.players.update(LOCAL_PLAYER_ID, { coins: balanceAfter })
    const tx: WalletTx = {
      id,
      kind: 'earn',
      amount,
      reason,
      gameId,
      refId,
      balanceAfter,
      createdAt: Date.now()
    }
    await db.walletTx.add(tx)
    return tx
  })
}

export async function spendCoins(params: {
  amount: number
  reason: string
  gameId?: string | null
  refId?: string | null
}): Promise<WalletTx> {
  const { amount, reason, gameId = null, refId = null } = params
  if (!Number.isFinite(amount) || amount <= 0) throw new WalletError('INVALID_AMOUNT')
  const id = txId('spend', refId)
  const existing = await db.walletTx.get(id)
  if (existing) return existing
  return db.transaction('rw', db.players, db.walletTx, async () => {
    const player = await db.players.get(LOCAL_PLAYER_ID)
    if (!player) throw new WalletError('INVALID_AMOUNT')
    if (player.coins < amount) throw new WalletError('INSUFFICIENT_FUNDS')
    const balanceAfter = player.coins - amount
    await db.players.update(LOCAL_PLAYER_ID, { coins: balanceAfter })
    const tx: WalletTx = {
      id,
      kind: 'spend',
      amount,
      reason,
      gameId,
      refId,
      balanceAfter,
      createdAt: Date.now()
    }
    await db.walletTx.add(tx)
    return tx
  })
}
