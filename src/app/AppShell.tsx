import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { I18nProvider, useI18n } from '../i18n'
import { ToastProvider } from './components/Toast'
import { ConfirmProvider } from './components/Confirm'
import { BottomNav } from './components/BottomNav'
import { UpdatePrompt } from './components/UpdatePrompt'
import { openAndMigrate, db } from '../db/db'
import { useLiveQuery } from 'dexie-react-hooks'
import type { AppTheme } from '../db/types'
import { navigate, useHashRoute } from './router'
import { useToast } from './components/Toast'
import { initPlatform, setPlatformToastHandler } from '../platform/init'
import { installDebugBridge } from '../platform/debugBridge'
import {
  HomePage,
  GamesPage,
  ShopPage,
  ProfilePage,
  SettingsPage,
  BasketballPage,
  LevelSelectPage,
  GameplayPage,
  ResultPage,
  AchievementsPage,
  RewardsPage
} from './pages'

function resolveTheme(theme: AppTheme): 'light' | 'dark' {
  if (theme === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return theme
}

function useAppTheme(): void {
  const settings = useLiveQuery(() => db.settings.get('theme'), [], undefined)
  useEffect(() => {
    const theme = (settings?.value as AppTheme | undefined) ?? 'system'
    const apply = () => {
      document.documentElement.dataset.theme = resolveTheme(theme)
    }
    apply()
    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)')
      mq.addEventListener('change', apply)
      return () => mq.removeEventListener('change', apply)
    }
  }, [settings?.value])
}

function useSwUpdateGuard(): void {
  useEffect(() => {
    let last = 0
    const check = () => {
      const now = Date.now()
      if (now - last < 10_000) return
      last = now
      void navigator.serviceWorker
        ?.getRegistration()
        .then((reg) => reg?.update())
        .catch(() => undefined)
    }
    check()
    const onVisible = () => {
      if (document.visibilityState === 'visible') check()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', check)
    window.addEventListener('online', check)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', check)
      window.removeEventListener('online', check)
    }
  }, [])
}

function Splash() {
  const { t } = useI18n()
  return (
    <div className="splash">
      <div className="splash-logo" aria-hidden>
        🏀
      </div>
      <div className="splash-text">{t('app.title')}</div>
      <div className="splash-text" style={{ fontSize: 13, fontWeight: 500 }}>
        {t('splash.loading')}
      </div>
    </div>
  )
}

function Router({ path }: { path: string }) {
  if (path === '/home') return <HomePage />
  if (path === '/games') return <GamesPage />
  if (path === '/shop') return <ShopPage />
  if (path === '/profile') return <ProfilePage />
  if (path === '/achievements') return <AchievementsPage />
  if (path === '/rewards') return <RewardsPage />
  if (path === '/settings') return <SettingsPage />
  if (path === '/basketball') return <BasketballPage />
  if (path.startsWith('/basketball/levels/')) {
    return <LevelSelectPage mode={path.split('/')[3] ?? 'campaign'} />
  }
  if (path.startsWith('/basketball/play/')) {
    return <GameplayPage mode={path.split('/')[3] ?? 'endless'} levelParam={path.split('/')[4]} />
  }
  if (path === '/result') return <ResultPage />
  navigate('/home', true)
  return null
}

function Shell() {
  const path = useHashRoute()
  useAppTheme()
  useSwUpdateGuard()
  return (
    <div className="app-shell">
      <main className="page">
        <Router path={path} />
      </main>
      <UpdatePrompt />
      <BottomNav />
    </div>
  )
}

function Boot({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const { toast } = useToast()
  useEffect(() => {
    openAndMigrate()
      .then(() => {
        setPlatformToastHandler(toast)
        initPlatform()
        installDebugBridge()
        setReady(true)
      })
      .catch((err) => {
        console.error('DB init failed', err)
        setReady(true)
      })
  }, [toast])
  return <>{ready ? children : <Splash />}</>
}

export function AppShell() {
  return (
    <I18nProvider>
      <ToastProvider>
        <ConfirmProvider>
          <Boot>
            <Shell />
          </Boot>
        </ConfirmProvider>
      </ToastProvider>
    </I18nProvider>
  )
}
