export interface GameMeta {
  id: string
  nameKey: string
  nameFallback: string
  icon: string
  color: string
  version: string
  status: 'active' | 'coming-soon'
  hubPath: string | null
  descKey: string
  descFallback: string
}

export const GAMES: GameMeta[] = [
  {
    id: 'basketball',
    nameKey: 'basketball.title',
    nameFallback: 'Basketball',
    icon: '🏀',
    color: '#f97316',
    version: '0.1.0',
    status: 'active',
    hubPath: '/basketball',
    descKey: 'basketball.sub',
    descFallback: 'Arcade ném bóng 2.5D'
  },
  {
    id: 'game-02',
    nameKey: 'games.comingSoon',
    nameFallback: 'Game 02',
    icon: '🎲',
    color: '#6366f1',
    version: '0.0.0',
    status: 'coming-soon',
    hubPath: null,
    descKey: 'games.comingSoon',
    descFallback: 'Sắp ra mắt'
  },
  {
    id: 'game-03',
    nameKey: 'games.comingSoon',
    nameFallback: 'Game 03',
    icon: '🎳',
    color: '#22c55e',
    version: '0.0.0',
    status: 'coming-soon',
    hubPath: null,
    descKey: 'games.comingSoon',
    descFallback: 'Sắp ra mắt'
  },
  {
    id: 'game-04',
    nameKey: 'games.comingSoon',
    nameFallback: 'Game 04',
    icon: '🐸',
    color: '#14b8a6',
    version: '0.0.0',
    status: 'coming-soon',
    hubPath: null,
    descKey: 'games.comingSoon',
    descFallback: 'Sắp ra mắt'
  },
  {
    id: 'game-05',
    nameKey: 'games.comingSoon',
    nameFallback: 'Game 05',
    icon: '🧩',
    color: '#a855f7',
    version: '0.0.0',
    status: 'coming-soon',
    hubPath: null,
    descKey: 'games.comingSoon',
    descFallback: 'Sắp ra mắt'
  },
  {
    id: 'game-06',
    nameKey: 'games.comingSoon',
    nameFallback: 'Game 06',
    icon: '🚀',
    color: '#ef4444',
    version: '0.0.0',
    status: 'coming-soon',
    hubPath: null,
    descKey: 'games.comingSoon',
    descFallback: 'Sắp ra mắt'
  },
  {
    id: 'game-07',
    nameKey: 'games.comingSoon',
    nameFallback: 'Game 07',
    icon: '🎹',
    color: '#eab308',
    version: '0.0.0',
    status: 'coming-soon',
    hubPath: null,
    descKey: 'games.comingSoon',
    descFallback: 'Sắp ra mắt'
  }
]
