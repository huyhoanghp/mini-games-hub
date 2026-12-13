export interface AchievementDef {
  id: string
  icon: string
  titleKey: string
  descKey: string
  rewardCoins: number
  goal: number
  metric:
    | 'gamesPlayed'
    | 'shotsTaken'
    | 'shotsMade'
    | 'coinsEarned'
    | 'campaignStars'
    | 'swishes'
    | 'perfectLevels'
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-shot', icon: '🏀', titleKey: 'ach.firstShot.title', descKey: 'ach.firstShot.desc', rewardCoins: 10, goal: 1, metric: 'shotsTaken' },
  { id: 'first-made', icon: '🎯', titleKey: 'ach.firstMade.title', descKey: 'ach.firstMade.desc', rewardCoins: 15, goal: 1, metric: 'shotsMade' },
  { id: 'first-game', icon: '🎮', titleKey: 'ach.firstGame.title', descKey: 'ach.firstGame.desc', rewardCoins: 20, goal: 1, metric: 'gamesPlayed' },
  { id: 'sharp-shooter', icon: '🏹', titleKey: 'ach.sharpShooter.title', descKey: 'ach.sharpShooter.desc', rewardCoins: 30, goal: 50, metric: 'shotsMade' },
  { id: 'marathon', icon: '🔥', titleKey: 'ach.marathon.title', descKey: 'ach.marathon.desc', rewardCoins: 40, goal: 100, metric: 'shotsTaken' },
  { id: 'rich-kid', icon: '💰', titleKey: 'ach.richKid.title', descKey: 'ach.richKid.desc', rewardCoins: 25, goal: 500, metric: 'coinsEarned' },
  { id: 'swish-master', icon: '✨', titleKey: 'ach.swishMaster.title', descKey: 'ach.swishMaster.desc', rewardCoins: 50, goal: 10, metric: 'swishes' },
  { id: 'star-collector', icon: '⭐', titleKey: 'ach.starCollector.title', descKey: 'ach.starCollector.desc', rewardCoins: 45, goal: 30, metric: 'campaignStars' },
  { id: 'perfectionist', icon: '👑', titleKey: 'ach.perfectionist.title', descKey: 'ach.perfectionist.desc', rewardCoins: 60, goal: 5, metric: 'perfectLevels' },
  { id: 'veteran', icon: '🏆', titleKey: 'ach.veteran.title', descKey: 'ach.veteran.desc', rewardCoins: 80, goal: 25, metric: 'gamesPlayed' }
]
