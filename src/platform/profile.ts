import { db } from '../db/db'
import { LOCAL_PLAYER_ID, type PlayerStats } from '../db/types'

export function xpForLevel(level: number): number {
  return level * 200
}

export async function addXp(amount: number): Promise<{ leveledUp: boolean; level: number }> {
  const player = await db.players.get(LOCAL_PLAYER_ID)
  if (!player || amount <= 0) return { leveledUp: false, level: player?.level ?? 1 }
  let xp = player.xp + amount
  let level = player.level
  while (xp >= xpForLevel(level)) {
    xp -= xpForLevel(level)
    level += 1
  }
  await db.players.update(LOCAL_PLAYER_ID, { xp, level })
  return { leveledUp: level > player.level, level }
}

export async function bumpStats(delta: Partial<PlayerStats>): Promise<void> {
  const player = await db.players.get(LOCAL_PLAYER_ID)
  if (!player) return
  const stats: PlayerStats = {
    gamesPlayed: player.stats.gamesPlayed + (delta.gamesPlayed ?? 0),
    shotsTaken: player.stats.shotsTaken + (delta.shotsTaken ?? 0),
    shotsMade: player.stats.shotsMade + (delta.shotsMade ?? 0),
    playSeconds: player.stats.playSeconds + (delta.playSeconds ?? 0)
  }
  await db.players.update(LOCAL_PLAYER_ID, { stats })
}
