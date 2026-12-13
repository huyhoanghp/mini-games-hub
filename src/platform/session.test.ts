import { describe, it, expect, afterEach } from 'vitest'
import { MiniGamesDB, setDbForTests, db } from '../db/db'
import { LOCAL_PLAYER_ID } from '../db/types'
import { startGameSession, endGameSession } from './session'

const created: MiniGamesDB[] = []

async function makeDb(name: string): Promise<MiniGamesDB> {
  const instance = new MiniGamesDB(name)
  created.push(instance)
  setDbForTests(instance)
  await instance.open()
  return instance
}

afterEach(async () => {
  for (const db of created.splice(0)) {
    db.close()
    await db.delete()
  }
})

describe('Game Session (tích hợp stats + wallet + achievements + progress)', () => {
  it('SESS-01: endSession cập nhật stats + coins + xp', async () => {
    await makeDb('test-sess-01')
    const sessionId = await startGameSession('basketball', 'endless')
    const summary = await endGameSession(sessionId, {
      gameId: 'basketball',
      mode: 'endless',
      score: 55,
      shotsTaken: 12,
      shotsMade: 5,
      swishes: 2,
      durationSeconds: 90,
      coinsEarned: 45,
      xpEarned: 120
    })
    expect(summary.coinsAdded).toBe(45)
    expect(summary.leveledUp).toBe(false)
    const player = await db.players.get(LOCAL_PLAYER_ID)
    expect(player!.stats.gamesPlayed).toBe(1)
    expect(player!.stats.shotsTaken).toBe(12)
    expect(player!.stats.shotsMade).toBe(5)
    expect(player!.stats.swishes).toBe(2)
    expect(player!.stats.playSeconds).toBe(90)
    expect(player!.coins).toBe(45 + 45)
    expect(player!.xp).toBe(120)
  })

  it('SESS-02: cùng sessionId gọi lần 2 → không cộng dồn (idempotent)', async () => {
    await makeDb('test-sess-02')
    const sessionId = await startGameSession('basketball', 'time-attack')
    await endGameSession(sessionId, {
      gameId: 'basketball',
      mode: 'time-attack',
      shotsTaken: 10,
      shotsMade: 4,
      coinsEarned: 30,
      xpEarned: 50,
      durationSeconds: 60
    })
    const again = await endGameSession(sessionId, {
      gameId: 'basketball',
      mode: 'time-attack',
      shotsTaken: 10,
      shotsMade: 4,
      coinsEarned: 30,
      xpEarned: 50,
      durationSeconds: 60
    })
    expect(again.alreadyDone).toBe(true)
    expect(again.coinsAdded).toBe(0)
    const player = await db.players.get(LOCAL_PLAYER_ID)
    expect(player!.stats.gamesPlayed).toBe(1)
    expect(player!.coins).toBe(30 + 45)
  })

  it('SESS-03: campaign stars → progress lưu + campaignStars cộng + mở màn kế', async () => {
    await makeDb('test-sess-03')
    const sessionId = await startGameSession('basketball', 'campaign')
    await endGameSession(sessionId, {
      gameId: 'basketball',
      mode: 'campaign',
      level: 3,
      stars: 2,
      score: 150,
      perfectLevel: true,
      shotsTaken: 8,
      shotsMade: 6,
      coinsEarned: 20,
      xpEarned: 30,
      durationSeconds: 45
    })
    const levelMeta = await db.gameProgress.get('basketball:level:3')
    expect(levelMeta).toBeTruthy()
    const data = levelMeta!.data as { stars: number; bestScore: number; unlocked: boolean }
    expect(data.stars).toBe(2)
    expect(data.bestScore).toBe(150)
    expect(data.unlocked).toBe(true)
    const campaignMeta = await db.gameProgress.get('basketball:campaign')
    expect((campaignMeta!.data as { highestUnlocked: number }).highestUnlocked).toBe(4)
    const player = await db.players.get(LOCAL_PLAYER_ID)
    expect(player!.stats.campaignStars).toBe(2)
    expect(player!.stats.perfectLevels).toBe(1)
  })

  it('SESS-04: achievements tự unlock sau session + thưởng cộng vào ví', async () => {
    await makeDb('test-sess-04')
    const sessionId = await startGameSession('basketball', 'endless')
    const summary = await endGameSession(sessionId, {
      gameId: 'basketball',
      mode: 'endless',
      shotsTaken: 6,
      shotsMade: 2,
      coinsEarned: 10,
      xpEarned: 20,
      durationSeconds: 40
    })
    const ids = summary.unlockedAchievements.map((a) => a.id).sort()
    expect(ids).toEqual(['first-game', 'first-made', 'first-shot'])
    expect(summary.balanceAfter).toBe(10 + 10 + 15 + 20)
  })

  it('SESS-05: level up khi xp vượt ngưỡng (250 xp → level 2)', async () => {
    await makeDb('test-sess-05')
    const sessionId = await startGameSession('basketball', 'time-attack')
    const summary = await endGameSession(sessionId, {
      gameId: 'basketball',
      mode: 'time-attack',
      coinsEarned: 5,
      xpEarned: 250,
      durationSeconds: 60
    })
    expect(summary.leveledUp).toBe(true)
    expect(summary.newLevel).toBe(2)
    const player = await db.players.get(LOCAL_PLAYER_ID)
    expect(player!.level).toBe(2)
    expect(player!.xp).toBe(50)
  })
})
