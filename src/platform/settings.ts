import { db } from '../db/db'
import { DEFAULT_SETTINGS, type AppSettings } from '../db/types'

export async function getSettings(): Promise<AppSettings> {
  const rows = await db.settings.toArray()
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value])) as Partial<AppSettings>
  return { ...DEFAULT_SETTINGS, ...map }
}

export async function updateSetting<K extends keyof AppSettings>(
  key: K,
  value: AppSettings[K]
): Promise<void> {
  await db.settings.put({ key, value })
}
