import Phaser from 'phaser'
import type { GameInstance, GameLaunchParams } from '../types'
import { GameplayScene, type GameplaySceneData } from './scenes/GameplayScene'
import type { ShotResolution } from './physics/hoop'

export interface BasketballGameCallbacks {
  onResolved?: (res: ShotResolution, points: number) => void
  onStats?: (stats: { score: number; shots: number; made: number }) => void
}

export function createBasketballInstance(
  params: GameLaunchParams,
  labels: Record<string, string>,
  callbacks: BasketballGameCallbacks = {}
): GameInstance {
  const rect = params.container.getBoundingClientRect()
  const width = Math.max(rect.width, 240)
  const height = Math.max(rect.height, 320)

  const sceneData: GameplaySceneData = {
    mode: params.mode,
    viewport: { width, height },
    labels,
    onResolved: (res, points) => {
      callbacks.onResolved?.(res, points)
      void points
    },
    onStats: (stats) => callbacks.onStats?.(stats)
  }

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: params.container,
    width,
    height,
    backgroundColor: '#101a33',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [new GameplayScene(sceneData)]
  })

  return {
    destroy: () => {
      return new Promise<void>((resolve) => {
        game.destroy(true)
        resolve()
      })
    }
  }
}
