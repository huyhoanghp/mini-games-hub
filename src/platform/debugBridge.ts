import { getBalance, earnCoins, spendCoins, WalletError } from './wallet'
import { evaluateAchievements, getAchievementOverview } from './achievements/engine'
import { startGameSession, endGameSession } from './session'
import { saveProgress, loadProgress } from './progress'
import type { GameSessionResult } from './session'

declare global {
  interface Window {
    __mgh?: MghBridge
  }
}

export interface MghBridge {
  getBalance(): Promise<number>
  earnCoins(params: { amount: number; reason: string; refId?: string | null }): Promise<unknown>
  spendCoins(params: { amount: number; reason: string; refId?: string | null }): Promise<unknown>
  startSession(gameId: string, mode: string): Promise<string>
  endSession(sessionId: string, result: GameSessionResult): Promise<unknown>
  evaluateAchievements(): Promise<unknown>
  achievementOverview(): Promise<unknown>
  saveProgress(gameId: string, slot: string, data: unknown): Promise<void>
  loadProgress(gameId: string, slot: string): Promise<unknown>
  fps(): Promise<number>
}

export function installDebugBridge(): void {
  const bridge: MghBridge = {
    getBalance,
    earnCoins: (p) =>
      earnCoins({ amount: p.amount, reason: p.reason, refId: p.refId ?? null, gameId: null }),
    spendCoins: (p) =>
      spendCoins({ amount: p.amount, reason: p.reason, refId: p.refId ?? null, gameId: null }),
    startSession: startGameSession,
    endSession: endGameSession,
    evaluateAchievements,
    achievementOverview: getAchievementOverview,
    saveProgress,
    loadProgress,
    fps: () =>
      new Promise<number>((resolve) => {
        let n = 0
        const t0 = performance.now()
        const tick = () => {
          n++
          if (n >= 60) resolve(Math.round(n / ((performance.now() - t0) / 1000)))
          else requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      })
  }
  window.__mgh = bridge
}

export { WalletError }
