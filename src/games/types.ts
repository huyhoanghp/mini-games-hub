export interface GameLaunchParams {
  mode: string
  level?: number | null
  container: HTMLElement
}

export interface GameInstance {
  destroy(): Promise<void> | void
  pause?(): void
  resume?(): void
}

export interface GameModule {
  id: string
  createInstance(params: GameLaunchParams): Promise<GameInstance> | GameInstance
}

export type GameStatus = 'active' | 'coming-soon'
