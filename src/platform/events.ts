export type PlatformEvent =
  | { type: 'game:started'; gameId: string; sessionId: string; mode: string }
  | {
      type: 'game:ended'
      gameId: string
      sessionId: string
      mode: string
      score: number
      coinsEarned: number
    }
  | { type: 'stats:updated' }
  | { type: 'wallet:changed'; balanceAfter: number }
  | { type: 'achievement:unlocked'; achievementId: string; rewardCoins: number }
  | { type: 'progress:updated'; gameId: string; slot: string }

export type PlatformEventHandler = (event: PlatformEvent) => void

const handlers = new Map<PlatformEvent['type'], Set<PlatformEventHandler>>()

export function onPlatformEvent(
  type: PlatformEvent['type'],
  handler: PlatformEventHandler
): () => void {
  let set = handlers.get(type)
  if (!set) {
    set = new Set()
    handlers.set(type, set)
  }
  set.add(handler)
  return () => {
    set!.delete(handler)
  }
}

export function emitPlatformEvent(event: PlatformEvent): void {
  const set = handlers.get(event.type)
  if (!set) return
  for (const handler of set) {
    try {
      handler(event)
    } catch (err) {
      console.error(`platform event handler error (${event.type})`, err)
    }
  }
}

export function clearPlatformEventHandlers(): void {
  handlers.clear()
}
