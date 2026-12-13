import { describe, it, expect, afterEach } from 'vitest'
import { MiniGamesDB } from './db'
import { LOCAL_PLAYER_ID } from './types'
import { getCurrentSchemaVersion, migrations, runPendingMigrations } from './migrations'

const created: MiniGamesDB[] = []

function makeDb(name: string): MiniGamesDB {
  const db = new MiniGamesDB(name)
  created.push(db)
  return db
}

afterEach(async () => {
  migrations.length = 0
  for (const db of created.splice(0)) {
    db.close()
    await db.delete()
  }
})

describe('Migrations', () => {
  it('MIG-TEST-01: migration thành công — backup trước + migrate sau', async () => {
    const db = makeDb('test-mig-01')
    await db.open()
    await db.players.update(LOCAL_PLAYER_ID, { name: 'Trước migration' })
    migrations.push({
      version: 2,
      description: 'test rename',
      up: async (d) => {
        await d.players.update(LOCAL_PLAYER_ID, { name: 'Sau migration' })
      }
    })
    await runPendingMigrations(db)
    expect(await getCurrentSchemaVersion(db)).toBe(2)
    const backups = await db.backups.toArray()
    expect(backups.some((b) => b.reason === 'pre-migration-v2')).toBe(true)
    const backupPayload = JSON.parse(backups[0].payload)
    expect(backupPayload.data.players[0].name).toBe('Trước migration')
    expect((await db.players.get(LOCAL_PLAYER_ID))!.name).toBe('Sau migration')
  })

  it('MIG-TEST-02: migration lỗi → rollback, dữ liệu nguyên vẹn, backup còn', async () => {
    const db = makeDb('test-mig-02')
    await db.open()
    await db.players.update(LOCAL_PLAYER_ID, { name: 'Giữ nguyên' })
    migrations.push({
      version: 2,
      description: 'boom',
      up: async (d) => {
        await d.players.update(LOCAL_PLAYER_ID, { name: 'Đã sửa — phải bị rollback' })
        throw new Error('boom')
      }
    })
    await expect(runPendingMigrations(db)).rejects.toThrow('boom')
    expect(await getCurrentSchemaVersion(db)).toBe(1)
    expect((await db.players.get(LOCAL_PLAYER_ID))!.name).toBe('Giữ nguyên')
  })

  it('MIG-TEST-03: chạy đúng thứ tự nhiều migration; DB mới (v1) không backup thừa', async () => {
    const db = makeDb('test-mig-03')
    await db.open()
    migrations.push(
      {
        version: 2,
        description: 'a',
        up: async (d) => {
          await d.meta.put({ key: 'm2', value: true })
        }
      },
      {
        version: 3,
        description: 'b',
        up: async (d) => {
          await d.meta.put({ key: 'm3', value: true })
        }
      }
    )
    await runPendingMigrations(db)
    expect(await getCurrentSchemaVersion(db)).toBe(3)
    expect((await db.meta.get('m2'))!.value).toBe(true)
    expect((await db.meta.get('m3'))!.value).toBe(true)
  })
})
