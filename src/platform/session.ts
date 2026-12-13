import { db } from '../db/db'
import { LOCAL_PLAYER_ID } from '../db/types'
import { earnCoins } from './wallet'
import { addXp, bumpStats } from './profile'
import { evaluateAchievements } from './achievements/engine'
import { mergeProgress } from './progress'
import { emitPlatformEvent } from './events'

export interface GameSessionResult {
  gameId: string
  mode: string
  level?: number | null
  score?: number
  shotsTaken?: number
  shotsMade?: number
  swishes?: number
  stars?: number
  perfectLevel?: boolean
  durationSeconds?: number
  coinsEarned?: number
  xpEarned?: number
}

export interface GameEndSummary {
  sessionId: string
  alreadyDone: boolean
  coinsAdded: number
  xpAdded: number
  leveledUp: boolean
  newLevel: number
  unlockedAchievements: { id: string; rewardCoins: number }[]
  balanceAfter: number
}

export async function startGameSession(gameId: string, mode: string): Promise<string> {
  const sessionId = `s_${Date.now().toString(36)}_${crypto.randomUUID().slice(0, 8)}`
  emitPlatformEvent({ type: 'game:started', gameId, sessionId, mode })
  return sessionId
}

export async function endGameSession(
  sessionId: string,
  result: GameSessionResult
): Promise<GameEndSummary> {
  const doneKey = `sess:${sessionId}:done`
  const done = await db.meta.get(doneKey)
  if (done) {
    const player = await db.players.get(LOCAL_PLAYER_ID)
    const prev = done.value as Partial<GameEndSummary>
    return {
      sessionId,
      alreadyDone: true,
      coinsAdded: 0,
      xpAdded: 0,
      leveledUp: false,
      newLevel: player?.level ?? 1,
      unlockedAchievements: [],
      balanceAfter: prev.balanceAfter ?? player?.coins ?? 0
    }
  }

  const coinsEarned = Math.max(0, Math.round(result.coinsEarned ?? 0))
  const xpEarned = Math.max(0, Math.round(result.xpEarned ?? 0))
  const unlocked: { id: string; rewardCoins: number }[] = []
  let coinsAdded = 0
  let leveledUp = false
  let newLevel = 1

  if (coinsEarned > 0) {
    const tx = await earnCoins({
      amount: coinsEarned,
      reason: `game:${result.gameId}:${result.mode}`,
      gameId: result.gameId,
      refId: `sess:${sessionId}:coins`
    })
    coinsAdded = tx.amount
    emitPlatformEvent({ type: 'wallet:changed', balanceAfter: tx.balanceAfter })
  }

  const delta = {
    gamesPlayed: 1,
    shotsTaken: Math.max(0, Math.round(result.shotsTaken ?? 0)),
    shotsMade: Math.max(0, Math.round(result.shotsMade ?? 0)),
    playSeconds: Math.max(0, Math.round(result.durationSeconds ?? 0)),
    swishes: Math.max(0, Math.round(result.swishes ?? 0)),
    campaignStars: 0,
    perfectLevels: result.perfectLevel ? 1 : 0
  }
  if (result.mode === 'campaign' && typeof result.stars === 'number') {
    const maxStars = Math.min(3, Math.max(0, Math.round(result.stars)))
    delta.campaignStars = maxStars
    if (typeof result.level === 'number') {
      await mergeProgress(
        result.gameId,
        `level:${result.level}`,
        {
          stars: maxStars,
          bestScore: Math.round(result.score ?? 0),
          unlocked: true
        },
        { starsMax: true, scoreMax: true }
      )
      if (maxStars > 0 && typeof result.level === 'number') {
        const next = await mergeProgress(result.gameId, 'campaign', {
          highestUnlocked: Math.max(0, Number((await readHighestUnlocked(result.gameId)) ?? 1))
        })
        const want = result.level + 1
        if (want > Number(next.highestUnlocked ?? 1)) {
          await saveHighestUnlocked(result.gameId, want)
        }
      }
    }
  }
  await bumpStats(delta)
  emitPlatformEvent({ type: 'stats:updated' })

  if (xpEarned > 0) {
    const xp = await addXp(xpEarned)
    leveledUp = xp.leveledUp
    newLevel = xp.level
  }

  const evalResult = await evaluateAchievements()
  for (const def of evalResult.newlyUnlocked) {
    unlocked.push({ id: def.id, rewardCoins: def.rewardCoins })
  }

  const player = await db.players.get(LOCAL_PLAYER_ID)
  const summary: GameEndSummary = {
    sessionId,
    alreadyDone: false,
    coinsAdded,
    xpAdded: xpEarned,
    leveledUp,
    newLevel,
    unlockedAchievements: unlocked,
    balanceAfter: player?.coins ?? 0
  }
  await db.meta.put({ key: doneKey, value: summary })
  emitPlatformEvent({
    type: 'game:ended',
    gameId: result.gameId,
    sessionId,
    mode: result.mode,
    score: Math.round(result.score ?? 0),
    coinsEarned
  })
  return summary
}

async function readHighestUnlocked(gameId: string): Promise<number | null> {
  const meta = await loadCampaignMeta(gameId)
  return meta?.highestUnlocked ?? null
}

async function loadCampaignMeta(gameId: string): Promise<{ highestUnlocked?: number } | null> {
  const row = await db.gameProgress.get(`${gameId}:campaign`)
  return row ? (row.data as { highestUnlocked?: number }) : null
}

async function saveHighestUnlocked(gameId: string, level: number): Promise<void> {
  await mergeProgress(gameId, 'campaign', { highestUnlocked: level })
}
