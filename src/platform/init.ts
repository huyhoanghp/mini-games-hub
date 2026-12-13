import { onPlatformEvent } from './events'
import { evaluateAchievements } from './achievements/engine'

let toastHandler: ((message: string) => void) | null = null

export function setPlatformToastHandler(handler: (message: string) => void): void {
  toastHandler = handler
}

export function initPlatform(): void {
  onPlatformEvent('achievement:unlocked', (event) => {
    if (event.type !== 'achievement:unlocked') return
    toastHandler?.(`🏅 Thành tích: ${event.achievementId} (+${event.rewardCoins} 🪙)`)
  })
  void evaluateAchievements().catch((err) =>
    console.error('platform boot evaluate failed', err)
  )
}
