import { describe, it, expect, afterEach } from 'vitest'
import { MiniGamesDB, setDbForTests, db } from '../../db/db'
import { LOCAL_PLAYER_ID } from '../../db/types'
import { evaluateAchievements, getAchievementOverview } from './engine'
import { bumpStats } from '../profile'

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

describe('Achievement engine', () => {
  it('ACH-01: đủ điều kiện → unlock + thưởng xu đúng', async () => {
    await makeDb('test-ach-01')
    await bumpStats({ shotsTaken: 1, shotsMade: 1 })
    const result = await evaluateAchievements()
    const ids = result.newlyUnlocked.map((d) => d.id).sort()
    expect(ids).toEqual(['first-made', 'first-shot'])
    const player = await db.players.get(LOCAL_PLAYER_ID)
    expect(player!.coins).toBe(10 + 15)
  })

  it('ACH-02: evaluate 2 lần → không unlock lại, không thưởng lại', async () => {
    await makeDb('test-ach-02')
    await bumpStats({ shotsTaken: 1 })
    await evaluateAchievements()
    const coinsAfterFirst = (await db.players.get(LOCAL_PLAYER_ID))!.coins
    const second = await evaluateAchievements()
    expect(second.newlyUnlocked.length).toBe(0)
    const coinsAfterSecond = (await db.players.get(LOCAL_PLAYER_ID))!.coins
    expect(coinsAfterSecond).toBe(coinsAfterFirst)
  })

  it('ACH-03: metric coinsEarned = tổng xu earn (kể cả thưởng thành tích)', async () => {
    await makeDb('test-ach-03')
    await bumpStats({ shotsTaken: 1 })
    await evaluateAchievements()
    const overview = await getAchievementOverview()
    const richKid = overview.find((o) => o.def.id === 'rich-kid')!
    expect(richKid.value).toBe(10)
  })

  it('ACH-04: nhiều thành tích cùng lúc + chưa đủ thì vẫn khóa', async () => {
    await makeDb('test-ach-04')
    await bumpStats({ gamesPlayed: 1, shotsTaken: 3, shotsMade: 3 })
    const result = await evaluateAchievements()
    const ids = result.newlyUnlocked.map((d) => d.id).sort()
    expect(ids).toEqual(['first-game', 'first-made', 'first-shot'])
    const sharp = await db.achievements.get('sharp-shooter')
    expect(sharp?.unlockedAt ?? null).toBeNull()
    const records = await db.achievements.toArray()
    expect(records.length).toBe(3)
  })
})
