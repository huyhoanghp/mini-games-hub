import { describe, it, expect, afterEach } from 'vitest'
import { MiniGamesDB } from './db'
import { DEFAULT_SETTINGS, LOCAL_PLAYER_ID } from './types'

const created: MiniGamesDB[] = []

function makeDb(name: string): MiniGamesDB {
  const db = new MiniGamesDB(name)
  created.push(db)
  return db
}

afterEach(async () => {
  for (const db of created.splice(0)) {
    db.close()
    await db.delete()
  }
})

describe('DB v1', () => {
  it('DB-TEST-01: mở DB v1 với đủ 8 bảng', async () => {
    const db = makeDb('test-db-01')
    await db.open()
    expect(db.tables.map((t) => t.name).sort()).toEqual([
      'achievements',
      'backups',
      'gameProgress',
      'inventory',
      'meta',
      'players',
      'settings',
      'walletTx'
    ])
  })

  it('DB-TEST-02: seed đúng — player mặc định + settings + skin classic + schemaVersion', async () => {
    const db = makeDb('test-db-02')
    await db.open()
    const player = await db.players.get(LOCAL_PLAYER_ID)
    expect(player).toBeTruthy()
    expect(player!.level).toBe(1)
    expect(player!.coins).toBe(0)
    expect(player!.stats.gamesPlayed).toBe(0)
    const settings = await db.settings.toArray()
    const map = Object.fromEntries(settings.map((s) => [s.key, s.value]))
    expect(map.language).toBe(DEFAULT_SETTINGS.language)
    expect(map.theme).toBe(DEFAULT_SETTINGS.theme)
    const inv = await db.inventory.get('skin-classic')
    expect(inv!.owned).toBe(true)
    expect(inv!.source).toBe('default')
    const meta = await db.meta.get('schemaVersion')
    expect(Number(meta!.value)).toBe(1)
  })

  it('DB-TEST-03: CRUD walletTx + gameProgress', async () => {
    const db = makeDb('test-db-03')
    await db.open()
    await db.walletTx.add({
      id: 'earn:ref-1',
      kind: 'earn',
      amount: 10,
      reason: 'test',
      gameId: 'basketball',
      refId: 'ref-1',
      balanceAfter: 10,
      createdAt: Date.now()
    })
    expect((await db.walletTx.get('earn:ref-1'))!.amount).toBe(10)
    await db.gameProgress.put({
      id: 'basketball:main',
      gameId: 'basketball',
      slot: 'main',
      data: { level: 3 },
      updatedAt: Date.now()
    })
    expect(await db.gameProgress.get('basketball:main')).toBeTruthy()
  })

  it('DB-TEST-04: mở lại DB (instance mới cùng tên) không mất dữ liệu', async () => {
    const name = 'test-db-04'
    const dbA = makeDb(name)
    await dbA.open()
    await dbA.players.update(LOCAL_PLAYER_ID, { name: 'Hoàng' })
    dbA.close()
    const dbB = new MiniGamesDB(name)
    created.push(dbB)
    await dbB.open()
    expect((await dbB.players.get(LOCAL_PLAYER_ID))!.name).toBe('Hoàng')
  })
})
