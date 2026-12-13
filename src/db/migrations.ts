import type { MiniGamesDB } from './db'
import { persistBackup } from './backup'
import { SCHEMA_VERSION } from './types'

export interface Migration {
  version: number
  description: string
  up: (db: MiniGamesDB) => Promise<void>
}

export const migrations: Migration[] = []

export async function getCurrentSchemaVersion(db: MiniGamesDB): Promise<number> {
  const row = await db.meta.get('schemaVersion')
  return row ? Number(row.value) : SCHEMA_VERSION
}

export async function runPendingMigrations(db: MiniGamesDB): Promise<void> {
  let current = await getCurrentSchemaVersion(db)
  for (const migration of migrations) {
    if (migration.version <= current) continue
    await persistBackup(db, `pre-migration-v${migration.version}`)
    await db.transaction('rw', db.tables, async () => {
      await migration.up(db)
      await db.meta.put({ key: 'schemaVersion', value: migration.version })
    })
    current = migration.version
  }
}
