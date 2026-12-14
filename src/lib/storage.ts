import type { DailyStats, Settings, Task } from './types'

const KEYS = {
  settings: 'kitty-pomo:settings:v1',
  tasks: 'kitty-pomo:tasks:v1',
  stats: 'kitty-pomo:stats:v1'
} as const

export const DEFAULT_SETTINGS: Settings = {
  focusMin: 25,
  shortBreakMin: 5,
  longBreakMin: 15,
  soundOn: true,
  rainOn: false,
  volume: 0.55,
  notificationsOn: true,
  autoStartBreak: false
}

export function todayKey(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEYS.settings)
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw) as Partial<Settings>
    return { ...DEFAULT_SETTINGS, ...parsed }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveSettings(s: Settings): void {
  try {
    localStorage.setItem(KEYS.settings, JSON.stringify(s))
  } catch {
    // ignore quota errors
  }
}

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(KEYS.tasks)
    if (!raw) {
      return [
        { id: 't-1', text: 'read one chapter', done: false },
        { id: 't-2', text: 'review study notes', done: false }
      ]
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Task[]) : []
  } catch {
    return []
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(KEYS.tasks, JSON.stringify(tasks))
  } catch {
    // ignore
  }
}

export function loadTodayStats(): DailyStats {
  const today = todayKey()
  try {
    const raw = localStorage.getItem(KEYS.stats)
    if (!raw) return { date: today, completed: 0, focusMinutes: 0 }
    const parsed = JSON.parse(raw) as DailyStats
    if (parsed.date !== today) {
      return { date: today, completed: 0, focusMinutes: 0 }
    }
    return parsed
  } catch {
    return { date: today, completed: 0, focusMinutes: 0 }
  }
}

export function saveTodayStats(stats: DailyStats): void {
  try {
    localStorage.setItem(KEYS.stats, JSON.stringify(stats))
  } catch {
    // ignore
  }
}
