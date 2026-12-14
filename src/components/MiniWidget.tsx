import React from 'react'
import { formatTime, phaseTitle } from '../lib/usePomodoro'
import type { Phase } from '../lib/types'
import { CrescentBadgeIcon, ResetIcon, SkipIcon } from './PixelIcons'

interface MiniWidgetProps {
  phase: Phase
  running: boolean
  secondsLeft: number
  completedToday: number
  isPipWindow?: boolean
  onToggle: () => void
  onSkip: () => void
  onReset: () => void
  onExpand: () => void
}

export const MiniWidget: React.FC<MiniWidgetProps> = ({
  phase,
  running,
  secondsLeft,
  completedToday,
  isPipWindow = false,
  onToggle,
  onSkip,
  onReset,
  onExpand
}) => {
  const catSrc = new URL(
    running ? './art/cat-awake.png' : './art/cat-sleep.png',
    window.location.href
  ).href

  return (
    <div className={`mini-widget ${isPipWindow ? 'is-pip' : ''}`}>
      <div className="mini-top">
        <div className="mini-brand">
          <img
            src={catSrc}
            alt="Kitty"
            className="mini-cat"
          />
          <div>
            <div className="mini-title">KITTY</div>
            <div className="mini-phase">{phaseTitle(phase)}</div>
          </div>
        </div>
        {!isPipWindow && (
          <button
            type="button"
            className="mini-expand-btn"
            onClick={onExpand}
            title="Return to full study room"
          >
            full view
          </button>
        )}
      </div>

      <div className="mini-middle">
        <div className="mini-plaque">{formatTime(secondsLeft)}</div>
        <button type="button" className="mini-start-btn" onClick={onToggle}>
          {running ? '⏸ PAUSE' : '▶ START'}
        </button>
      </div>

      <div className="mini-bottom">
        <span className="mini-count">
          <CrescentBadgeIcon filled className="mini-moon-icon" />
          today: {completedToday}
        </span>
        <div className="mini-actions">
          <button type="button" className="mini-icon-btn" onClick={onSkip} title="Skip phase" aria-label="Skip phase">
            <SkipIcon />
          </button>
          <button type="button" className="mini-icon-btn" onClick={onReset} title="Reset timer" aria-label="Reset timer">
            <ResetIcon />
          </button>
        </div>
      </div>
    </div>
  )
}
