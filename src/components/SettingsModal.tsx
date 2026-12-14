import React from 'react'
import type { Settings } from '../lib/types'
import { SettingsNavIcon } from './PixelIcons'

interface SettingsModalProps {
  settings: Settings
  onChange: (patch: Partial<Settings>) => void
  onClose: () => void
}

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val))

export const SettingsModal: React.FC<SettingsModalProps> = ({ settings, onChange, onClose }) => {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section className="academia-modal settings-modal" onClick={(e) => e.stopPropagation()} aria-label="Settings">
        <header className="modal-header">
          <div className="modal-title-group">
            <SettingsNavIcon className="modal-title-icon" />
            <h2>SETTINGS</h2>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close settings">
            ×
          </button>
        </header>

        <div className="settings-section">
          <div className="setting-row">
            <span>focus time</span>
            <div className="stepper">
              <button
                type="button"
                onClick={() => onChange({ focusMin: clamp(settings.focusMin - 5, 5, 90) })}
                aria-label="Decrease focus time"
              >
                ◀
              </button>
              <span className="stepper-val">{settings.focusMin} min</span>
              <button
                type="button"
                onClick={() => onChange({ focusMin: clamp(settings.focusMin + 5, 5, 90) })}
                aria-label="Increase focus time"
              >
                ▶
              </button>
            </div>
          </div>

          <div className="setting-row">
            <span>short break</span>
            <div className="stepper">
              <button
                type="button"
                onClick={() => onChange({ shortBreakMin: clamp(settings.shortBreakMin - 1, 1, 30) })}
                aria-label="Decrease short break"
              >
                ◀
              </button>
              <span className="stepper-val">{settings.shortBreakMin} min</span>
              <button
                type="button"
                onClick={() => onChange({ shortBreakMin: clamp(settings.shortBreakMin + 1, 1, 30) })}
                aria-label="Increase short break"
              >
                ▶
              </button>
            </div>
          </div>

          <div className="setting-row">
            <span>long break</span>
            <div className="stepper">
              <button
                type="button"
                onClick={() => onChange({ longBreakMin: clamp(settings.longBreakMin - 5, 5, 45) })}
                aria-label="Decrease long break"
              >
                ◀
              </button>
              <span className="stepper-val">{settings.longBreakMin} min</span>
              <button
                type="button"
                onClick={() => onChange({ longBreakMin: clamp(settings.longBreakMin + 5, 5, 45) })}
                aria-label="Increase long break"
              >
                ▶
              </button>
            </div>
          </div>
        </div>

        <div className="settings-divider" />

        <div className="settings-section">
          <div className="setting-row">
            <span>chime sound</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundOn}
              className={`pixel-toggle ${settings.soundOn ? 'is-on' : ''}`}
              onClick={() => onChange({ soundOn: !settings.soundOn })}
            >
              <span className="toggle-knob" />
            </button>
          </div>

          <div className="setting-row">
            <span>rain ambience</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.rainOn}
              className={`pixel-toggle ${settings.rainOn ? 'is-on' : ''}`}
              onClick={() => onChange({ rainOn: !settings.rainOn })}
            >
              <span className="toggle-knob" />
            </button>
          </div>

          <div className="setting-row">
            <span>volume</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.volume}
              onChange={(e) => onChange({ volume: Number(e.target.value) })}
              className="pixel-slider"
              aria-label="Audio volume"
            />
          </div>

          <div className="setting-row">
            <span>notifications</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.notificationsOn}
              className={`pixel-toggle ${settings.notificationsOn ? 'is-on' : ''}`}
              onClick={() => {
                const next = !settings.notificationsOn
                if (next && typeof Notification !== 'undefined' && Notification.permission === 'default') {
                  void Notification.requestPermission()
                }
                onChange({ notificationsOn: next })
              }}
            >
              <span className="toggle-knob" />
            </button>
          </div>

          <div className="setting-row">
            <span>auto-start break</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoStartBreak}
              className={`pixel-toggle ${settings.autoStartBreak ? 'is-on' : ''}`}
              onClick={() => onChange({ autoStartBreak: !settings.autoStartBreak })}
            >
              <span className="toggle-knob" />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
