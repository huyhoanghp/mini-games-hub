import { useRef } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/db'
import { useI18n } from '../../i18n'
import { getSettings, updateSetting } from '../../platform/settings'
import type { AppTheme } from '../../db/types'
import { useToast } from '../components/Toast'
import { useConfirm } from '../components/Confirm'
import { exportBackupDownload, restoreBackup } from '../../db/backup'

function Seg<T extends string>({
  value,
  options,
  onChange,
  labels
}: {
  value: T
  options: T[]
  onChange: (v: T) => void
  labels: Record<T, string>
}) {
  return (
    <div className="seg">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          className={`seg-btn ${value === opt ? 'active' : ''}`}
          onClick={() => onChange(opt)}
        >
          {labels[opt]}
        </button>
      ))}
    </div>
  )
}

function VolumeRow({
  label,
  value,
  onChange
}: {
  label: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div className="row row-between" style={{ fontSize: 13, color: 'var(--text-2)' }}>
        <span>{label}</span>
        <span>{Math.round(value * 100)}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: '100%' }}
        aria-label={label}
      />
    </div>
  )
}

export function SettingsPage() {
  const { t, setLang } = useI18n()
  const { toast } = useToast()
  const { confirm } = useConfirm()
  const settings = useLiveQuery(async () => getSettings(), [], undefined)
  const fileRef = useRef<HTMLInputElement>(null)

  if (!settings) return null

  const themeLabels: Record<AppTheme, string> = {
    light: t('settings.theme.light'),
    dark: t('settings.theme.dark'),
    system: t('settings.theme.system')
  }

  return (
    <>
      <h1 className="page-title">{t('settings.title')}</h1>

      <div className="card">
        <h2 className="card-title">{t('settings.general')}</h2>
        <div className="field-label">{t('settings.language')}</div>
        <Seg
          value={settings.language}
          options={['vi', 'en']}
          labels={{ vi: 'Tiếng Việt', en: 'English' }}
          onChange={(v) => {
            setLang(v)
            toast(t('settings.saved'))
          }}
        />
        <div className="field-label" style={{ marginTop: 12 }}>
          {t('settings.theme')}
        </div>
        <Seg
          value={settings.theme}
          options={['light', 'dark', 'system']}
          labels={themeLabels}
          onChange={(v) => void updateSetting('theme', v)}
        />
      </div>

      <div className="card">
        <h2 className="card-title">{t('settings.audio')}</h2>
        <VolumeRow
          label={t('settings.masterVolume')}
          value={settings.masterVolume}
          onChange={(v) => void updateSetting('masterVolume', v)}
        />
        <VolumeRow
          label={t('settings.musicVolume')}
          value={settings.musicVolume}
          onChange={(v) => void updateSetting('musicVolume', v)}
        />
        <VolumeRow
          label={t('settings.sfxVolume')}
          value={settings.sfxVolume}
          onChange={(v) => void updateSetting('sfxVolume', v)}
        />
        <div className="row row-between" style={{ marginTop: 4 }}>
          <span style={{ fontSize: 14 }}>{t('settings.vibration')}</span>
          <input
            type="checkbox"
            checked={settings.vibration}
            onChange={(e) => void updateSetting('vibration', e.target.checked)}
            style={{ width: 22, height: 22 }}
            aria-label={t('settings.vibration')}
          />
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">{t('settings.data')}</h2>
        <div className="row" style={{ flexWrap: 'wrap' }}>
          <button
            className="btn"
            onClick={async () => {
              await exportBackupDownload(db)
              toast(t('settings.backupDone'))
            }}
          >
            💾 {t('settings.backup')}
          </button>
          <button className="btn" onClick={() => fileRef.current?.click()}>
            📂 {t('settings.restore')}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              try {
                const text = await file.text()
                const ok = await confirm({
                  title: t('settings.restore'),
                  text: t('settings.resetConfirm'),
                  danger: true
                })
                if (ok) {
                  await restoreBackup(db, text)
                  toast(t('settings.restored'))
                }
              } catch {
                toast(t('settings.restoreFailed'))
              } finally {
                e.target.value = ''
              }
            }}
          />
        </div>
        <button
          className="btn btn-danger btn-block"
          style={{ marginTop: 12 }}
          onClick={async () => {
            const ok = await confirm({
              title: t('settings.reset'),
              text: t('settings.resetConfirm'),
              danger: true
            })
            if (!ok) return
            await Promise.all([
              db.walletTx.clear(),
              db.achievements.clear(),
              db.gameProgress.clear()
            ])
            await db.players.update('local', {
              coins: 0,
              xp: 0,
              level: 1,
              stats: {
                gamesPlayed: 0,
                shotsTaken: 0,
                shotsMade: 0,
                playSeconds: 0,
                swishes: 0,
                campaignStars: 0,
                perfectLevels: 0
              }
            })
            toast(t('settings.resetDone'))
          }}
        >
          🗑️ {t('settings.reset')}
        </button>
      </div>

      <div className="card">
        <h2 className="card-title">{t('settings.about')}</h2>
        <div className="row row-between" data-testid="app-version">
          <span style={{ color: 'var(--text-2)' }}>{t('settings.version')}</span>
          <span className="mono">{__APP_VERSION__}</span>
        </div>
        <div className="row row-between" style={{ marginTop: 6 }}>
          <span style={{ color: 'var(--text-2)' }}>{t('app.title')}</span>
          <span className="mono">PWA · 7 games</span>
        </div>
      </div>
    </>
  )
}
