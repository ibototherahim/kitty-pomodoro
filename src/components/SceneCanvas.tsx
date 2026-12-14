import React, { useState } from 'react'
import { formatTime, phaseTitle } from '../lib/usePomodoro'
import type { Phase } from '../lib/types'
import { AmbientCanvas } from './AmbientCanvas'

interface SceneCanvasProps {
  phase: Phase
  running: boolean
  secondsLeft: number
  rainOn: boolean
  onToggle: () => void
  onSelectPhase: (phase: Phase) => void
  onPetKitty: () => void
}

export const SceneCanvas: React.FC<SceneCanvasProps> = ({
  phase,
  running,
  secondsLeft,
  rainOn,
  onToggle,
  onSelectPhase,
  onPetKitty
}) => {
  const [petHearts, setPetHearts] = useState(0)

  const handlePet = () => {
    onPetKitty()
    setPetHearts((n) => n + 1)
  }

  return (
    <div className="scene-stage">
      <img
        src="./art/room-scene.png"
        alt="Rainy moonlit dark academia library with heirloom leather book"
        className="scene-backdrop"
        draggable={false}
      />

      {/* Native pixel-grid animated rain (masked behind mullions), coffee steam, and candle motes */}
      <AmbientCanvas rainBoost={rainOn} />

      {/* Phase selector pills */}
      <div className="phase-pills" role="tablist" aria-label="Timer mode">
        {(
          [
            ['focus', 'Focus'],
            ['short', 'Short'],
            ['long', 'Long']
          ] as [Phase, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={phase === id}
            className={`phase-pill ${phase === id ? 'is-active' : ''}`}
            onClick={() => onSelectPhase(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Phase header */}
      <div className="phase-heading">{phaseTitle(phase)}</div>

      {/* Interactive Tuxedo Kitty perched on the heirloom book */}
      <button
        type="button"
        className={`kitty-companion ${running ? 'is-awake' : 'is-sleeping'}`}
        onClick={handlePet}
        title="Click to pet Kitty"
        aria-label="Pet Kitty"
      >
        <img
          src={running ? './art/cat-awake.png' : './art/cat-sleep.png'}
          alt={running ? 'Awake tuxedo kitty' : 'Sleeping tuxedo kitty'}
          draggable={false}
        />
      </button>

      {/* Kitty speech bubble */}
      <div className={`kitty-bubble ${running ? 'is-heart' : 'is-zzz'}`} aria-hidden="true">
        {running ? <span className="bubble-heart">♥</span> : <span className="bubble-zzz">Zzz</span>}
      </div>

      {/* Floating pet heart burst */}
      {petHearts > 0 && (
        <div key={petHearts} className="pet-heart-burst" aria-hidden="true">
          ♥
        </div>
      )}

      {/* Live countdown inside the blank ivory parchment plaque */}
      <div className="timer-plaque" aria-live="polite">
        <span className="timer-digits">{formatTime(secondsLeft)}</span>
      </div>

      {/* Tactile dusty-rose & gold START / PAUSE button on the leather cover */}
      <button
        type="button"
        className={`start-clasp-btn ${running ? 'is-running' : ''}`}
        onClick={onToggle}
      >
        <span className="clasp-icon" aria-hidden="true">
          {running ? '⏸' : '▶'}
        </span>
        <span>{running ? 'PAUSE' : 'START'}</span>
      </button>
    </div>
  )
}
