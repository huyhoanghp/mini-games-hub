export interface PlayerStats {
  gamesPlayed: number
  shotsTaken: number
  shotsMade: number
  playSeconds: number
  swishes: number
  campaignStars: number
  perfectLevels: number
}

export interface Player {
  id: string
  name: string
  avatar: string
  level: number
  xp: number
  coins: number
  joinedAt: number
  stats: PlayerStats
}

export interface WalletTx {
  id: string
  kind: 'earn' | 'spend'
  amount: number
  reason: string
  gameId: string | null
  refId: string | null
  balanceAfter: number
  createdAt: number
}

export interface AchievementRecord {
  id: string
  unlockedAt: number | null
  rewardGiven: boolean
}

export interface GameProgress {
  id: string
  gameId: string
  slot: string
  data: unknown
  updatedAt: number
}

export interface InventoryItem {
  id: string
  kind: 'ball-skin'
  owned: boolean
  acquiredAt: number | null
  source: 'default' | 'purchase' | 'achievement' | 'gift'
}

export interface SettingRow {
  key: string
  value: unknown
}

export interface BackupRecord {
  id?: number
  createdAt: number
  reason: string
  payload: string
}

export interface MetaRow {
  key: string
  value: unknown
}

export const SCHEMA_VERSION = 1

export type AppTheme = 'light' | 'dark' | 'system'
export interface AppSettings {
  language: 'vi' | 'en'
  theme: AppTheme
  masterVolume: number
  musicVolume: number
  sfxVolume: number
  vibration: boolean
}

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'vi',
  theme: 'system',
  masterVolume: 0.8,
  musicVolume: 0.6,
  sfxVolume: 0.9,
  vibration: true
}

export const LOCAL_PLAYER_ID = 'local'
