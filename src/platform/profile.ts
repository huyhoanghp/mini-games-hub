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
  const cur = player.stats
  const stats: PlayerStats = {
    gamesPlayed: (cur.gamesPlayed ?? 0) + (delta.gamesPlayed ?? 0),
    shotsTaken: (cur.shotsTaken ?? 0) + (delta.shotsTaken ?? 0),
    shotsMade: (cur.shotsMade ?? 0) + (delta.shotsMade ?? 0),
    playSeconds: (cur.playSeconds ?? 0) + (delta.playSeconds ?? 0),
    swishes: (cur.swishes ?? 0) + (delta.swishes ?? 0),
    campaignStars: (cur.campaignStars ?? 0) + (delta.campaignStars ?? 0),
    perfectLevels: (cur.perfectLevels ?? 0) + (delta.perfectLevels ?? 0)
  }
  await db.players.update(LOCAL_PLAYER_ID, { stats })
}
