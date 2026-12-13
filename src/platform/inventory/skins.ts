export interface BallSkinDef {
  id: string
  nameKey: string
  nameFallback: string
  price: number
  unlock: 'free' | 'purchase' | 'achievement'
  achievementId?: string
  colorA: string
  colorB: string
  fx?: 'trail' | 'spark' | 'flame' | 'ice' | 'galaxy'
}

export const BALL_SKINS: BallSkinDef[] = [
  { id: 'skin-classic', nameKey: 'skin.classic', nameFallback: 'Classic', price: 0, unlock: 'free', colorA: '#f97316', colorB: '#c2410c' },
  { id: 'skin-carbon', nameKey: 'skin.carbon', nameFallback: 'Carbon', price: 150, unlock: 'purchase', colorA: '#334155', colorB: '#0f172a' },
  { id: 'skin-neon', nameKey: 'skin.neon', nameFallback: 'Neon', price: 300, unlock: 'purchase', colorA: '#22d3ee', colorB: '#8b5cf6', fx: 'trail' },
  { id: 'skin-galaxy', nameKey: 'skin.galaxy', nameFallback: 'Galaxy', price: 500, unlock: 'purchase', colorA: '#7c3aed', colorB: '#1e1b4b', fx: 'galaxy' },
  { id: 'skin-flame', nameKey: 'skin.flame', nameFallback: 'Flame', price: 400, unlock: 'purchase', colorA: '#f59e0b', colorB: '#dc2626', fx: 'flame' },
  { id: 'skin-ice', nameKey: 'skin.ice', nameFallback: 'Ice', price: 400, unlock: 'purchase', colorA: '#bae6fd', colorB: '#0284c7', fx: 'ice' },
  { id: 'skin-gold', nameKey: 'skin.gold', nameFallback: 'Gold', price: 800, unlock: 'purchase', colorA: '#fbbf24', colorB: '#b45309' },
  { id: 'skin-pixel', nameKey: 'skin.pixel', nameFallback: 'Pixel', price: 250, unlock: 'purchase', colorA: '#84cc16', colorB: '#365314' }
]

export function getSkin(id: string): BallSkinDef | undefined {
  return BALL_SKINS.find((s) => s.id === id)
}
