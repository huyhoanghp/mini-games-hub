import { db } from '../db/db'
import { emitPlatformEvent } from './events'

export interface ProgressMeta {
  stars?: number
  bestScore?: number
  [key: string]: unknown
}

export interface CampaignLevelState {
  unlocked: boolean
  stars: number
  bestScore: number
}

const defaultState: CampaignLevelState = { unlocked: false, stars: 0, bestScore: 0 }

export async function saveProgress(
  gameId: string,
  slot: string,
  data: unknown
): Promise<void> {
  await db.gameProgress.put({
    id: `${gameId}:${slot}`,
    gameId,
    slot,
    data,
    updatedAt: Date.now()
  })
  emitPlatformEvent({ type: 'progress:updated', gameId, slot })
}

export async function loadProgress<T = unknown>(
  gameId: string,
  slot: string
): Promise<T | null> {
  const row = await db.gameProgress.get(`${gameId}:${slot}`)
  return row ? (row.data as T) : null
}

export async function mergeProgress(
  gameId: string,
  slot: string,
  patch: Record<string, unknown>,
  options: { starsMax?: boolean; scoreMax?: boolean } = {}
): Promise<ProgressMeta> {
  const current = (await loadProgress<ProgressMeta>(gameId, slot)) ?? {}
  const next: ProgressMeta = { ...current, ...patch }
  if (options.starsMax) {
    next.stars = Math.max(Number(current.stars ?? 0), Number(patch.stars ?? 0))
  }
  if (options.scoreMax) {
    next.bestScore = Math.max(Number(current.bestScore ?? 0), Number(patch.bestScore ?? 0))
  }
  await saveProgress(gameId, slot, next)
  return next
}

export function levelState(meta: ProgressMeta | null, _level: number): CampaignLevelState {
  if (!meta) return { ...defaultState }
  return {
    unlocked: Boolean(meta.unlocked ?? false),
    stars: Number(meta.stars ?? 0),
    bestScore: Number(meta.bestScore ?? 0)
  }
}
