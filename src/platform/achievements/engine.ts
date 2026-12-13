import { db } from '../../db/db'
import { LOCAL_PLAYER_ID, type AchievementRecord } from '../../db/types'
import { ACHIEVEMENTS, type AchievementDef } from './defs'
import { earnCoins } from '../wallet'
import { emitPlatformEvent } from '../events'

export interface AchievementProgressInfo {
  def: AchievementDef
  value: number
  unlockedAt: number | null
}

async function metricValue(metric: AchievementDef['metric']): Promise<number> {
  switch (metric) {
    case 'gamesPlayed':
    case 'shotsTaken':
    case 'shotsMade':
    case 'swishes':
    case 'campaignStars':
    case 'perfectLevels': {
      const player = await db.players.get(LOCAL_PLAYER_ID)
      return player?.stats?.[metric] ?? 0
    }
    case 'coinsEarned': {
      let sum = 0
      await db.walletTx.where('kind').equals('earn').each((tx) => {
        sum += tx.amount
      })
      return sum
    }
  }
}

export async function getAchievementOverview(): Promise<AchievementProgressInfo[]> {
  const records = await db.achievements.toArray()
  const overview: AchievementProgressInfo[] = []
  for (const def of ACHIEVEMENTS) {
    const value = await metricValue(def.metric)
    const rec = records.find((r) => r.id === def.id)
    overview.push({
      def,
      value,
      unlockedAt: rec?.unlockedAt ?? null
    })
  }
  return overview
}

export interface EvaluateResult {
  newlyUnlocked: AchievementDef[]
  records: AchievementRecord[]
}

export async function evaluateAchievements(): Promise<EvaluateResult> {
  const records = await db.achievements.toArray()
  const newlyUnlocked: AchievementDef[] = []
  for (const def of ACHIEVEMENTS) {
    const existing = records.find((r) => r.id === def.id)
    if (existing?.unlockedAt != null) continue
    const value = await metricValue(def.metric)
    if (value < def.goal) continue
    const unlockedAt = Date.now()
    await db.achievements.put({ id: def.id, unlockedAt, rewardGiven: true })
    if (def.rewardCoins > 0) {
      await earnCoins({
        amount: def.rewardCoins,
        reason: `ach:${def.id}`,
        refId: `ach:${def.id}`
      })
    }
    newlyUnlocked.push(def)
    emitPlatformEvent({
      type: 'achievement:unlocked',
      achievementId: def.id,
      rewardCoins: def.rewardCoins
    })
  }
  const after = await db.achievements.toArray()
  return { newlyUnlocked, records: after }
}
