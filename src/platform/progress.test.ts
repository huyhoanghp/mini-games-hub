import { describe, it, expect, afterEach } from 'vitest'
import { MiniGamesDB, setDbForTests } from '../db/db'
import { saveProgress, loadProgress, mergeProgress } from './progress'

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

describe('Game Progress', () => {
  it('PROG-01: save/load round-trip', async () => {
    await makeDb('test-prog-01')
    await saveProgress('basketball', 'level:1', { stars: 2, bestScore: 120 })
    const loaded = await loadProgress<{ stars: number; bestScore: number }>(
      'basketball',
      'level:1'
    )
    expect(loaded!.stars).toBe(2)
    expect(loaded!.bestScore).toBe(120)
  })

  it('PROG-02: merge starsMax/scoreMax giữ giá trị cao nhất', async () => {
    await makeDb('test-prog-02')
    await mergeProgress('basketball', 'level:5', { stars: 2, bestScore: 200 }, { starsMax: true, scoreMax: true })
    await mergeProgress('basketball', 'level:5', { stars: 1, bestScore: 90 }, { starsMax: true, scoreMax: true })
    const meta = await loadProgress<{ stars: number; bestScore: number }>('basketball', 'level:5')
    expect(meta!.stars).toBe(2)
    expect(meta!.bestScore).toBe(200)
    await mergeProgress('basketball', 'level:5', { stars: 3 }, { starsMax: true, scoreMax: true })
    const meta2 = await loadProgress<{ stars: number }>('basketball', 'level:5')
    expect(meta2!.stars).toBe(3)
  })

  it('PROG-03: campaign meta highestUnlocked cập nhật', async () => {
    await makeDb('test-prog-03')
    await mergeProgress('basketball', 'campaign', { highestUnlocked: 1 })
    await mergeProgress('basketball', 'campaign', { highestUnlocked: 4 })
    const meta = await loadProgress<{ highestUnlocked: number }>('basketball', 'campaign')
    expect(meta!.highestUnlocked).toBe(4)
  })
})
