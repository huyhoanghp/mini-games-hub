import Dexie, { type Table } from 'dexie'
import {
  DEFAULT_SETTINGS,
  LOCAL_PLAYER_ID,
  SCHEMA_VERSION,
  type AchievementRecord,
  type BackupRecord,
  type GameProgress,
  type InventoryItem,
  type MetaRow,
  type Player,
  type SettingRow,
  type WalletTx
} from './types'
import { runPendingMigrations } from './migrations'

export const DB_NAME = 'mini-games-hub'

export class MiniGamesDB extends Dexie {
  players!: Table<Player, string>
  walletTx!: Table<WalletTx, string>
  achievements!: Table<AchievementRecord, string>
  gameProgress!: Table<GameProgress, string>
  inventory!: Table<InventoryItem, string>
  settings!: Table<SettingRow, string>
  backups!: Table<BackupRecord, number>
  meta!: Table<MetaRow, string>

  constructor(name: string = DB_NAME) {
    super(name)
    this.version(1)
      .stores({
        players: 'id, level',
        walletTx: 'id, kind, createdAt, gameId, [kind+refId]',
        achievements: 'id, unlockedAt',
        gameProgress: 'id, gameId, updatedAt',
        inventory: 'id, kind, owned',
        settings: 'key',
        backups: '++id, createdAt',
        meta: 'key'
      })
    this.on('populate', async (tx) => {
        const now = Date.now()
        await tx.table('players').add({
          id: LOCAL_PLAYER_ID,
          name: 'Player',
          avatar: '🏀',
          level: 1,
          xp: 0,
          coins: 0,
          joinedAt: now,
          stats: {
            gamesPlayed: 0,
            shotsTaken: 0,
            shotsMade: 0,
            playSeconds: 0,
            swishes: 0,
            campaignStars: 0,
            perfectLevels: 0
          }
        })
        await tx.table('settings').bulkPut(
          Object.entries(DEFAULT_SETTINGS).map(([key, value]) => ({ key, value }))
        )
        await tx.table('inventory').add({
          id: 'skin-classic',
          kind: 'ball-skin',
          owned: true,
          acquiredAt: now,
          source: 'default'
        })
        await tx.table('meta').add({ key: 'schemaVersion', value: SCHEMA_VERSION })
      })
  }
}

export let db = new MiniGamesDB()

export function setDbForTests(instance: MiniGamesDB): void {
  db = instance
}

export async function openAndMigrate(): Promise<void> {
  await db.open()
  await runPendingMigrations(db)
}
