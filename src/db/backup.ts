import type { MiniGamesDB } from './db'

export const BACKUP_KIND = 'mini-games-hub-backup'
export const BACKUP_FORMAT = 1

export interface BackupPayload {
  kind: string
  format: number
  version: number
  exportedAt: number
  data: {
    players: unknown[]
    walletTx: unknown[]
    achievements: unknown[]
    gameProgress: unknown[]
    inventory: unknown[]
    settings: unknown[]
  }
  checksum: string
}

export class BackupValidationError extends Error {}

function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(',')}}`
}

async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function buildBackupFile(db: MiniGamesDB): Promise<{
  json: string
  payload: BackupPayload
}> {
  const versionRow = await db.meta.get('schemaVersion')
  const data = {
    players: await db.players.toArray(),
    walletTx: await db.walletTx.toArray(),
    achievements: await db.achievements.toArray(),
    gameProgress: await db.gameProgress.toArray(),
    inventory: await db.inventory.toArray(),
    settings: await db.settings.toArray()
  }
  const core = {
    kind: BACKUP_KIND,
    format: BACKUP_FORMAT,
    version: versionRow ? Number(versionRow.value) : 1,
    data
  }
  const checksum = await sha256Hex(canonicalJson(core))
  const withChecksum: BackupPayload = { ...core, exportedAt: Date.now(), checksum }
  return { json: canonicalJson(withChecksum), payload: withChecksum }
}

export async function persistBackup(db: MiniGamesDB, reason: string): Promise<number> {
  const { json } = await buildBackupFile(db)
  const id = await db.backups.add({ createdAt: Date.now(), reason, payload: json })
  await pruneBackups(db, 10)
  return id
}

async function pruneBackups(db: MiniGamesDB, keep: number): Promise<void> {
  const rows = await db.backups.orderBy('createdAt').reverse().toArray()
  const stale = rows.slice(keep)
  if (stale.length > 0) {
    await db.backups.bulkDelete(stale.map((r) => r.id!).filter((id) => id !== undefined))
  }
}

export function validateBackupText(text: string): BackupPayload {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new BackupValidationError('NOT_JSON')
  }
  const payload = parsed as Partial<BackupPayload>
  if (payload.kind !== BACKUP_KIND) throw new BackupValidationError('BAD_KIND')
  if (payload.format !== BACKUP_FORMAT) throw new BackupValidationError('BAD_FORMAT')
  if (typeof payload.version !== 'number') throw new BackupValidationError('BAD_VERSION')
  if (!payload.data || typeof payload.data !== 'object') throw new BackupValidationError('BAD_DATA')
  const { checksum } = payload as BackupPayload
  if (typeof checksum !== 'string') throw new BackupValidationError('BAD_CHECKSUM')
  return payload as BackupPayload
}

export async function verifyChecksum(payload: BackupPayload): Promise<boolean> {
  const { checksum, kind, format, version, data } = payload
  const expected = await sha256Hex(canonicalJson({ kind, format, version, data }))
  return expected === checksum
}

export async function restoreBackup(db: MiniGamesDB, text: string): Promise<void> {
  const payload = validateBackupText(text)
  if (!(await verifyChecksum(payload))) {
    throw new BackupValidationError('CHECKSUM_MISMATCH')
  }
  await persistBackup(db, 'pre-restore')
  await db.transaction('rw', db.tables, async () => {
    await Promise.all([
      db.players.clear(),
      db.walletTx.clear(),
      db.achievements.clear(),
      db.gameProgress.clear(),
      db.inventory.clear(),
      db.settings.clear()
    ])
    await db.players.bulkPut(payload.data.players as never[])
    await db.walletTx.bulkPut(payload.data.walletTx as never[])
    await db.achievements.bulkPut(payload.data.achievements as never[])
    await db.gameProgress.bulkPut(payload.data.gameProgress as never[])
    await db.inventory.bulkPut(payload.data.inventory as never[])
    await db.settings.bulkPut(payload.data.settings as never[])
  })
}

export async function exportBackupDownload(db: MiniGamesDB): Promise<void> {
  const { json } = await buildBackupFile(db)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `mini-games-backup_${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}
