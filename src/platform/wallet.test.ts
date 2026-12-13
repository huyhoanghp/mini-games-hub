import { describe, it, expect, afterEach } from 'vitest'
import { MiniGamesDB, setDbForTests } from '../db/db'
import { LOCAL_PLAYER_ID } from '../db/types'
import { earnCoins, spendCoins, WalletError } from './wallet'

const created: MiniGamesDB[] = []

async function makeDb(name: string): Promise<MiniGamesDB> {
  const db = new MiniGamesDB(name)
  created.push(db)
  setDbForTests(db)
  await db.open()
  return db
}

afterEach(async () => {
  for (const db of created.splice(0)) {
    db.close()
    await db.delete()
  }
})

describe('Wallet', () => {
  it('WALLET-01: earn cộng coins + ghi tx + balanceAfter đúng', async () => {
    await makeDb('test-wallet-01')
    const tx = await earnCoins({ amount: 30, reason: 'game:basketball', refId: 'r1' })
    expect(tx.balanceAfter).toBe(30)
    const player = await (await import('../db/db')).db.players.get(LOCAL_PLAYER_ID)
    expect(player!.coins).toBe(30)
    const history = await (await import('../db/db')).db.walletTx.toArray()
    expect(history.length).toBe(1)
    expect(history[0].kind).toBe('earn')
  })

  it('WALLET-02: spend trừ coins khi đủ số dư', async () => {
    await makeDb('test-wallet-02')
    await earnCoins({ amount: 100, reason: 'test', refId: 'a' })
    const tx = await spendCoins({ amount: 40, reason: 'buy skin', refId: 'b' })
    expect(tx.balanceAfter).toBe(60)
    const player = await (await import('../db/db')).db.players.get(LOCAL_PLAYER_ID)
    expect(player!.coins).toBe(60)
  })

  it('WALLET-03: spend quá số dư → INSUFFICIENT_FUNDS, không ghi tx', async () => {
    await makeDb('test-wallet-03')
    await expect(spendCoins({ amount: 5, reason: 'x', refId: 'x' })).rejects.toThrow(
      WalletError
    )
    const txs = await (await import('../db/db')).db.walletTx.toArray()
    expect(txs.length).toBe(0)
  })

  it('WALLET-04: cùng refId gọi 2 lần → chỉ 1 tx, không cộng trùng (chống trùng điểm)', async () => {
    await makeDb('test-wallet-04')
    const first = await earnCoins({ amount: 25, reason: 'shot', refId: 'shot-1' })
    const again = await earnCoins({ amount: 25, reason: 'shot', refId: 'shot-1' })
    expect(again.id).toBe(first.id)
    const player = await (await import('../db/db')).db.players.get(LOCAL_PLAYER_ID)
    expect(player!.coins).toBe(25)
    const txs = await (await import('../db/db')).db.walletTx.toArray()
    expect(txs.length).toBe(1)
  })

  it('WALLET-05: amount không hợp lệ (0, âm, NaN) → INVALID_AMOUNT', async () => {
    await makeDb('test-wallet-05')
    for (const bad of [0, -5, NaN, Infinity]) {
      await expect(
        earnCoins({ amount: bad, reason: 'x', refId: `bad-${bad}` })
      ).rejects.toThrow(WalletError)
    }
  })
})
