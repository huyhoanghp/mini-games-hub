import { describe, it, expect, afterEach } from 'vitest'
import { MiniGamesDB } from './db'
import { LOCAL_PLAYER_ID } from './types'
import {
  BackupValidationError,
  buildBackupFile,
  persistBackup,
  restoreBackup,
  validateBackupText,
  verifyChecksum
} from './backup'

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

describe('Backup / Restore', () => {
  it('BK-TEST-01: createBackup đúng format + checksum khớp', async () => {
    const db = makeDb('test-bk-01')
    await db.open()
    const { json, payload } = await buildBackupFile(db)
    expect(payload.kind).toBe('mini-games-hub-backup')
    expect(payload.format).toBe(1)
    expect(await verifyChecksum(payload)).toBe(true)
    expect(JSON.parse(json).checksum).toBe(payload.checksum)
  })

  it('BK-TEST-02: canonicalJson bất biến thứ tự key (checksum ổn định)', async () => {
    const db = makeDb('test-bk-02')
    await db.open()
    const a = await buildBackupFile(db)
    const b = await buildBackupFile(db)
    expect(a.payload.checksum).toBe(b.payload.checksum)
  })

  it('BK-TEST-03: checksum phát hiện file bị sửa', async () => {
    const db = makeDb('test-bk-03')
    await db.open()
    const { payload } = await buildBackupFile(db)
    const tampered = { ...payload, data: { ...payload.data, players: [] } }
    expect(await verifyChecksum(tampered as never)).toBe(false)
  })

  it('BK-TEST-04: validate từ chối JSON sai / file lạ', () => {
    expect(() => validateBackupText('{not json')).toThrow(BackupValidationError)
    expect(() => validateBackupText('{"kind":"other"}')).toThrow(BackupValidationError)
    expect(() => validateBackupText('{"kind":"mini-games-hub-backup"}')).toThrow(
      BackupValidationError
    )
  })

  it('BK-TEST-05: restore round-trip giữ nguyên dữ liệu', async () => {
    const db = makeDb('test-bk-05')
    await db.open()
    await db.players.update(LOCAL_PLAYER_ID, { name: 'Test', coins: 55 })
    await db.walletTx.add({
      id: 'earn:r1',
      kind: 'earn',
      amount: 55,
      reason: 'r',
      gameId: null,
      refId: 'r1',
      balanceAfter: 55,
      createdAt: 1
    })
    const { json } = await buildBackupFile(db)
    await db.players.clear()
    await db.walletTx.clear()
    await restoreBackup(db, json)
    expect((await db.players.get(LOCAL_PLAYER_ID))!.name).toBe('Test')
    expect((await db.players.get(LOCAL_PLAYER_ID))!.coins).toBe(55)
    expect((await db.walletTx.get('earn:r1'))!.amount).toBe(55)
  })

  it('BK-TEST-06: restore transaction — lỗi validate không ghi nửa vời', async () => {
    const db = makeDb('test-bk-06')
    await db.open()
    await db.players.update(LOCAL_PLAYER_ID, { name: 'Nguyên vẹn' })
    await expect(restoreBackup(db, '{"kind":"khac"}')).rejects.toThrow(BackupValidationError)
    expect((await db.players.get(LOCAL_PLAYER_ID))!.name).toBe('Nguyên vẹn')
  })

  it('BK-TEST-07: persistBackup ghi backupHistory + prune giữ tối đa 10', async () => {
    const db = makeDb('test-bk-07')
    await db.open()
    for (let i = 0; i < 13; i++) {
      await db.meta.put({ key: 'tmp', value: i })
      await persistBackup(db, `reason-${i}`)
    }
    const rows = await db.backups.toArray()
    expect(rows.length).toBe(10)
    expect(rows[0].reason).toBe('reason-3')
  })
})
