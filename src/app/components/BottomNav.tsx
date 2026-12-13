import { useHashRoute, navigate } from '../router'
import { useI18n } from '../../i18n'

const TABS = [
  { path: '/home', icon: '🏠', key: 'nav.home' },
  { path: '/games', icon: '🎮', key: 'nav.games' },
  { path: '/shop', icon: '🛒', key: 'nav.shop' },
  { path: '/profile', icon: '👤', key: 'nav.profile' },
  { path: '/settings', icon: '⚙️', key: 'nav.settings' }
] as const

export function BottomNav() {
  const path = useHashRoute()
  const { t } = useI18n()
  return (
    <nav className="bottom-nav">
      {TABS.map((tab) => {
        const active = path === tab.path || path.startsWith(`${tab.path}/`)
        return (
          <button
            key={tab.path}
            className={`nav-item ${active ? 'active' : ''}`}
            onClick={() => navigate(tab.path)}
            aria-label={t(tab.key)}
          >
            <span className="nav-icon" aria-hidden>
              {tab.icon}
            </span>
            {t(tab.key)}
          </button>
        )
      })}
    </nav>
  )
}
