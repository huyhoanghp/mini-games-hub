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

  const scene = new GameplayScene(sceneData)
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: params.container,
    width,
    height,
    backgroundColor: '#0e1630',
    scale: {
      mode: Phaser.Scale.NONE,
      autoCenter: Phaser.Scale.NO_CENTER
    },
    scene: [scene]
  })

  const onResize = () => {
    const r = params.container.getBoundingClientRect()
    scene.applyViewport(Math.max(r.width, 240), Math.max(r.height, 320))
  }
  window.addEventListener('resize', onResize)

  return {
    destroy: () => {
      window.removeEventListener('resize', onResize)
      return new Promise<void>((resolve) => {
        game.destroy(true)
        resolve()
      })
    },
    pause: () => scene.pauseGame(),
    resume: () => scene.resumeGame()
  }
}
