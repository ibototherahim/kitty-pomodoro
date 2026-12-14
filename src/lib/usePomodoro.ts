import { useCallback, useEffect, useRef, useState } from 'react'
import { soundEngine } from './sound'
import { loadTodayStats, saveTodayStats, todayKey } from './storage'
import type { DailyStats, Phase, Settings } from './types'

export function formatTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.ceil(totalSeconds))
  const m = Math.floor(clamped / 60)
  const s = clamped % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function phaseDurationSec(phase: Phase, settings: Settings): number {
  if (phase === 'focus') return settings.focusMin * 60
  if (phase === 'short') return settings.shortBreakMin * 60
  return settings.longBreakMin * 60
}

export function phaseTitle(phase: Phase): string {
  if (phase === 'focus') return 'STUDY TIME'
  if (phase === 'short') return 'SHORT BREAK'
  return 'LONG BREAK'
}

export function usePomodoro(settings: Settings) {
  const [phase, setPhase] = useState<Phase>('focus')
  const [running, setRunning] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(() => phaseDurationSec('focus', settings))
  const [stats, setStats] = useState<DailyStats>(() => loadTodayStats())

  const endTimeRef = useRef<number | null>(null)
  const prevSettingsRef = useRef(settings)

  // Sync remaining time when user edits durations while timer is idle & untouched
  useEffect(() => {
    const prev = prevSettingsRef.current
    prevSettingsRef.current = settings
    if (running) return
    const prevTotal = phaseDurationSec(phase, prev)
    const nextTotal = phaseDurationSec(phase, settings)
    if (prevTotal !== nextTotal && secondsLeft === prevTotal) {
      setSecondsLeft(nextTotal)
    }
  }, [settings, phase, running, secondsLeft])

  // Sync browser tab title
  useEffect(() => {
    const formatted = formatTime(secondsLeft)
    document.title = running ? `${formatted} · KITTY` : 'KITTY — Moonlit Study Pomodoro'
  }, [secondsLeft, running])

  // Sync rain ambience
  useEffect(() => {
    soundEngine.setRain(settings.rainOn, settings.volume)
    return () => {
      soundEngine.stopRain()
    }
  }, [settings.rainOn, settings.volume])

  const notify = useCallback(
    (title: string, body: string) => {
      if (!settings.notificationsOn || typeof Notification === 'undefined') return
      if (Notification.permission === 'granted') {
        new Notification(title, { body })
      }
    },
    [settings.notificationsOn]
  )

  const completePhase = useCallback(
    (wasSkipped = false) => {
      setRunning(false)
      endTimeRef.current = null

      let nextPhase: Phase = 'focus'
      if (phase === 'focus') {
        const today = todayKey()
        setStats((prev) => {
          const base = prev.date === today ? prev : { date: today, completed: 0, focusMinutes: 0 }
          const nextCount = wasSkipped ? base.completed : base.completed + 1
          const nextMins = wasSkipped ? base.focusMinutes : base.focusMinutes + settings.focusMin
          const updated: DailyStats = { date: today, completed: nextCount, focusMinutes: nextMins }
          saveTodayStats(updated)
          return updated
        })
        const nextCount = wasSkipped ? stats.completed : stats.completed + 1
        nextPhase = !wasSkipped && nextCount > 0 && nextCount % 4 === 0 ? 'long' : 'short'
        if (!wasSkipped) {
          if (settings.soundOn) soundEngine.playChime(settings.volume)
          notify('KITTY — Focus complete!', 'Time for a cozy little break.')
        }
      } else {
        nextPhase = 'focus'
        if (!wasSkipped) {
          if (settings.soundOn) soundEngine.playChime(settings.volume)
          notify('KITTY — Break is over!', 'Ready for another quiet study session?')
        }
      }

      setPhase(nextPhase)
      const nextDuration = phaseDurationSec(nextPhase, settings)
      setSecondsLeft(nextDuration)

      if (!wasSkipped && settings.autoStartBreak && nextPhase !== 'focus') {
        endTimeRef.current = Date.now() + nextDuration * 1000
        setRunning(true)
      }
    },
    [phase, settings, stats.completed, notify]
  )

  // Accurate tick interval
  useEffect(() => {
    if (!running) return
    if (!endTimeRef.current) {
      endTimeRef.current = Date.now() + secondsLeft * 1000
    }
    const id = window.setInterval(() => {
      if (!endTimeRef.current) return
      const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000))
      setSecondsLeft(remaining)
      if (remaining <= 0) {
        window.clearInterval(id)
        completePhase(false)
      }
    }, 250)
    return () => window.clearInterval(id)
  }, [running, completePhase, secondsLeft])

  const toggle = useCallback(() => {
    if (settings.notificationsOn && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      void Notification.requestPermission()
    }
    setRunning((prev) => {
      if (prev) {
        endTimeRef.current = null
        return false
      }
      endTimeRef.current = Date.now() + secondsLeft * 1000
      return true
    })
  }, [secondsLeft, settings.notificationsOn])

  const reset = useCallback(() => {
    setRunning(false)
    endTimeRef.current = null
    setSecondsLeft(phaseDurationSec(phase, settings))
  }, [phase, settings])

  const selectPhase = useCallback(
    (next: Phase) => {
      setRunning(false)
      endTimeRef.current = null
      setPhase(next)
      setSecondsLeft(phaseDurationSec(next, settings))
    },
    [settings]
  )

  const skip = useCallback(() => {
    completePhase(true)
  }, [completePhase])

  const totalSeconds = phaseDurationSec(phase, settings)
  const progress = totalSeconds > 0 ? Math.min(1, Math.max(0, (totalSeconds - secondsLeft) / totalSeconds)) : 0

  return {
    phase,
    running,
    secondsLeft,
    totalSeconds,
    progress,
    stats,
    toggle,
    reset,
    skip,
    selectPhase
  }
}
