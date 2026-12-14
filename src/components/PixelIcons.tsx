import React from 'react'

export const CatTitleIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 16 14" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="2" y="1" width="2" height="2" fill="#2c2436" />
    <rect x="12" y="1" width="2" height="2" fill="#2c2436" />
    <rect x="3" y="2" width="1" height="1" fill="#dba5b7" />
    <rect x="12" y="2" width="1" height="1" fill="#dba5b7" />
    <rect x="2" y="3" width="12" height="8" fill="#2c2436" />
    <rect x="1" y="4" width="14" height="6" fill="#2c2436" />
    <rect x="4" y="7" width="8" height="4" fill="#f5ebee" />
    <rect x="6" y="6" width="4" height="1" fill="#f5ebee" />
    <rect x="4" y="5" width="2" height="2" fill="#f9edef" />
    <rect x="10" y="5" width="2" height="2" fill="#f9edef" />
    <rect x="5" y="6" width="1" height="1" fill="#181120" />
    <rect x="10" y="6" width="1" height="1" fill="#181120" />
    <rect x="7" y="8" width="2" height="1" fill="#dba5b7" />
    <rect x="3" y="11" width="3" height="2" fill="#f5ebee" />
    <rect x="10" y="11" width="3" height="2" fill="#f5ebee" />
  </svg>
)

export const BookNavIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="3" y="2" width="10" height="12" fill="#633c53" />
    <rect x="2" y="3" width="1" height="10" fill="#46293b" />
    <rect x="4" y="3" width="8" height="9" fill="#523044" />
    <rect x="5" y="4" width="6" height="4" fill="#efe2c9" />
    <rect x="6" y="5" width="4" height="1" fill="#5b3d4a" />
    <rect x="6" y="7" width="3" height="1" fill="#8b6877" />
    <rect x="4" y="12" width="9" height="1" fill="#e6d6bc" />
    <rect x="12" y="2" width="1" height="2" fill="#d4b072" />
    <rect x="12" y="10" width="1" height="2" fill="#d4b072" />
    <rect x="5" y="13" width="2" height="2" fill="#dba5b7" />
  </svg>
)

export const TasksNavIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="3" y="2" width="9" height="12" fill="#efe2c9" />
    <rect x="2" y="12" width="10" height="2" fill="#d5c09e" />
    <rect x="3" y="2" width="9" height="1" fill="#d5c09e" />
    <rect x="5" y="5" width="5" height="1" fill="#6d4c5d" />
    <rect x="5" y="8" width="5" height="1" fill="#6d4c5d" />
    <rect x="5" y="11" width="3" height="1" fill="#6d4c5d" />
    {/* Quill */}
    <rect x="11" y="3" width="3" height="2" fill="#f7eff2" />
    <rect x="10" y="5" width="3" height="2" fill="#dfd2d9" />
    <rect x="9" y="7" width="2" height="2" fill="#c5b4be" />
    <rect x="8" y="9" width="1" height="2" fill="#dba5b7" />
  </svg>
)

export const StatsNavIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
    {/* Crescent moon */}
    <rect x="6" y="2" width="4" height="1" fill="#f5e6c8" />
    <rect x="4" y="3" width="3" height="2" fill="#f5e6c8" />
    <rect x="3" y="5" width="3" height="6" fill="#f5e6c8" />
    <rect x="4" y="11" width="3" height="2" fill="#f5e6c8" />
    <rect x="6" y="13" width="5" height="1" fill="#f5e6c8" />
    <rect x="10" y="12" width="2" height="1" fill="#d4b072" />
    {/* Little stars */}
    <rect x="11" y="4" width="1" height="1" fill="#dba5b7" />
    <rect x="13" y="7" width="1" height="1" fill="#f9edef" />
    <rect x="9" y="8" width="1" height="1" fill="#dba5b7" />
  </svg>
)

export const SettingsNavIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="7" y="1" width="2" height="2" fill="#c9a26d" />
    <rect x="7" y="13" width="2" height="2" fill="#c9a26d" />
    <rect x="1" y="7" width="2" height="2" fill="#c9a26d" />
    <rect x="13" y="7" width="2" height="2" fill="#c9a26d" />
    <rect x="3" y="3" width="2" height="2" fill="#a88052" />
    <rect x="11" y="3" width="2" height="2" fill="#a88052" />
    <rect x="3" y="11" width="2" height="2" fill="#a88052" />
    <rect x="11" y="11" width="2" height="2" fill="#a88052" />
    <rect x="4" y="4" width="8" height="8" fill="#c9a26d" />
    <rect x="6" y="6" width="4" height="4" fill="#21172a" />
  </svg>
)

export const CrescentBadgeIcon: React.FC<{ filled?: boolean; className?: string }> = ({
  filled = true,
  className
}) => (
  <svg className={className} viewBox="0 0 14 14" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="5" y="2" width="4" height="1" fill={filled ? '#dba5b7' : '#4f3b54'} />
    <rect x="3" y="3" width="3" height="2" fill={filled ? '#dba5b7' : '#4f3b54'} />
    <rect x="2" y="5" width="3" height="4" fill={filled ? '#f4ccd9' : '#4f3b54'} />
    <rect x="3" y="9" width="3" height="2" fill={filled ? '#dba5b7' : '#4f3b54'} />
    <rect x="5" y="11" width="4" height="1" fill={filled ? '#dba5b7' : '#4f3b54'} />
    <rect x="9" y="10" width="2" height="1" fill={filled ? '#b57b91' : '#3a2b40'} />
    {filled && <rect x="9" y="4" width="1" height="1" fill="#f9edef" />}
  </svg>
)

export const RainIcon: React.FC<{ active?: boolean; className?: string }> = ({ active, className }) => (
  <svg className={className} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="4" y="4" width="8" height="4" fill={active ? '#dba5b7' : '#9d8ca6'} />
    <rect x="3" y="5" width="10" height="3" fill={active ? '#dba5b7' : '#9d8ca6'} />
    <rect x="5" y="3" width="5" height="1" fill={active ? '#f4ccd9' : '#b7a6bf'} />
    <rect x="4" y="10" width="1" height="2" fill={active ? '#c8daf6' : '#73657d'} />
    <rect x="7" y="11" width="1" height="2" fill={active ? '#c8daf6' : '#73657d'} />
    <rect x="10" y="10" width="1" height="2" fill={active ? '#c8daf6' : '#73657d'} />
  </svg>
)

export const MiniModeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="2" y="3" width="12" height="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <rect x="8" y="8" width="4" height="3" fill="#dba5b7" />
  </svg>
)

export const SkipIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
    <polygon points="2,3 8,8 2,13" fill="currentColor" />
    <polygon points="8,3 14,8 8,13" fill="currentColor" />
  </svg>
)

export const ResetIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M12.5 8a4.5 4.5 0 1 1-1.4-3.3" strokeLinecap="square" />
    <polyline points="11.2,2.2 11.4,5.2 8.4,5" strokeLinecap="square" />
  </svg>
)

export const MoonPhaseOrb: React.FC<{ phaseIndex: number; active: boolean; current: boolean }> = ({
  phaseIndex,
  active,
  current
}) => {
  // 5 distinct lunar phase visuals: crescent -> first quarter -> full -> last quarter -> glowing full
  const lit = active ? '#efe7f2' : '#4a3d55'
  const shadow = '#201828'
  const rim = current ? '#dba5b7' : active ? '#c6b0cf' : '#5b4b68'

  return (
    <svg
      className={`moon-orb ${active ? 'is-lit' : ''} ${current ? 'is-current' : ''}`}
      viewBox="0 0 16 16"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="6.5" fill={shadow} stroke={rim} strokeWidth="1.3" />
      {phaseIndex === 0 && <path d="M8 2 A6 6 0 1 0 8 14 A4 6 0 1 1 8 2 Z" fill={lit} />}
      {phaseIndex === 1 && <path d="M8 2 A6 6 0 1 0 8 14 Z" fill={lit} />}
      {phaseIndex === 2 && <circle cx="8" cy="8" r="5.3" fill={lit} />}
      {phaseIndex === 3 && <path d="M8 2 A6 6 0 1 1 8 14 Z" fill={lit} />}
      {phaseIndex === 4 && (
        <>
          <circle cx="8" cy="8" r="5.3" fill={active ? '#f7d6e2' : '#3a2d44'} />
          {active && <circle cx="6.2" cy="6.2" r="1.4" fill="#ffffff" opacity="0.65" />}
        </>
      )}
    </svg>
  )
}
