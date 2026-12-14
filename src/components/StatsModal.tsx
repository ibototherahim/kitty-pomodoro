import React from 'react'
import type { DailyStats } from '../lib/types'
import { CrescentBadgeIcon, StatsNavIcon } from './PixelIcons'

interface StatsModalProps {
  stats: DailyStats
  onClose: () => void
}

function encourageLine(count: number): string {
  if (count === 0) return 'you got this!'
  if (count === 1) return 'lovely start tonight!'
  if (count < 4) return 'quietly crushing it!'
  if (count < 6) return 'so proud of you!'
  return 'moonlit scholar!'
}

export const StatsModal: React.FC<StatsModalProps> = ({ stats, onClose }) => {
  const slots = 6
  const filled = Math.min(slots, stats.completed)

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section className="academia-modal stats-modal" onClick={(e) => e.stopPropagation()} aria-label="Today's Stats">
        <header className="modal-header">
          <div className="modal-title-group">
            <StatsNavIcon className="modal-title-icon" />
            <h2>TODAY&apos;S STATS</h2>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close stats">
            ×
          </button>
        </header>

        <div className="stats-hero">
          <CrescentBadgeIcon filled className="stats-hero-moon" />
          <div className="stats-hero-numbers">
            <span className="stats-big-num">{stats.completed}</span>
            <span className="stats-big-label">
              {stats.completed === 1 ? 'session completed' : 'sessions completed'}
            </span>
            <span className="stats-sub-mins">{stats.focusMinutes} focused minutes today</span>
          </div>
        </div>

        <div className="stats-moon-tray" aria-label={`${filled} of ${slots} daily moons lit`}>
          {Array.from({ length: slots }).map((_, idx) => (
            <CrescentBadgeIcon
              key={idx}
              filled={idx < filled}
              className={`tray-moon ${idx < filled ? 'is-filled' : ''}`}
            />
          ))}
        </div>

        <div className="stats-kitty-banner">
          <img src="./art/cat-awake.png" alt="Kitty cheering you on" className="stats-kitty-img" />
          <span>{encourageLine(stats.completed)}</span>
        </div>
      </section>
    </div>
  )
}
