export type Phase = 'focus' | 'short' | 'long'

export type TabId = 'timer' | 'tasks' | 'stats' | 'settings'

export interface Task {
  id: string
  text: string
  done: boolean
}

export interface Settings {
  focusMin: number
  shortBreakMin: number
  longBreakMin: number
  soundOn: boolean
  rainOn: boolean
  volume: number // 0..1
  notificationsOn: boolean
  autoStartBreak: boolean
}

export interface DailyStats {
  date: string // YYYY-MM-DD
  completed: number
  focusMinutes: number
}
