import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { MiniWidget } from './components/MiniWidget'
import {
  BookNavIcon,
  CatTitleIcon,
  CrescentBadgeIcon,
  MiniModeIcon,
  RainIcon,
  ResetIcon,
  SettingsNavIcon,
  SkipIcon,
  StatsNavIcon,
  TasksNavIcon
} from './components/PixelIcons'
import { SceneCanvas } from './components/SceneCanvas'
import { SettingsModal } from './components/SettingsModal'
import { StatsModal } from './components/StatsModal'
import { TasksModal } from './components/TasksModal'
import { soundEngine } from './lib/sound'
import { loadSettings, loadTasks, saveSettings, saveTasks } from './lib/storage'
import type { Settings, TabId, Task } from './lib/types'
import { usePomodoro } from './lib/usePomodoro'
import { VideoPipController } from './lib/videoPip'

interface DocumentPiP {
  requestWindow: (opts: { width: number; height: number }) => Promise<Window>
}

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('timer')
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks())
  const [compactMode, setCompactMode] = useState(false)
  const [pipWindow, setPipWindow] = useState<Window | null>(null)
  const [videoPipActive, setVideoPipActive] = useState(false)
  const videoPipRef = useRef<VideoPipController | null>(null)

  const timer = usePomodoro(settings)

  // Keep fallback Video PiP canvas synced with live timer state
  useEffect(() => {
    if (!videoPipActive || !videoPipRef.current) return
    videoPipRef.current.render({
      phase: timer.phase,
      running: timer.running,
      secondsLeft: timer.secondsLeft,
      completedToday: timer.stats.completed
    })
  }, [videoPipActive, timer.phase, timer.running, timer.secondsLeft, timer.stats.completed])

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      saveSettings(next)
      return next
    })
  }, [])

  const addTask = useCallback((text: string) => {
    setTasks((prev) => {
      const next = [{ id: `t-${Date.now()}`, text, done: false }, ...prev]
      saveTasks(next)
      return next
    })
  }, [])

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
      saveTasks(next)
      return next
    })
  }, [])

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => {
      const next = prev.filter((t) => t.id !== id)
      saveTasks(next)
      return next
    })
  }, [])

  const clearDoneTasks = useCallback(() => {
    setTasks((prev) => {
      const next = prev.filter((t) => !t.done)
      saveTasks(next)
      return next
    })
  }, [])

  const handlePetKitty = useCallback(() => {
    if (settings.soundOn) {
      soundEngine.playPurr(settings.volume)
    }
  }, [settings.soundOn, settings.volume])

  const openMiniWidget = useCallback(async () => {
    // Close active Document PiP if open
    if (pipWindow && !pipWindow.closed) {
      pipWindow.close()
      setPipWindow(null)
      return
    }
    // Close active Video PiP if open
    if (videoPipActive && videoPipRef.current) {
      await videoPipRef.current.close()
      setVideoPipActive(false)
      return
    }

    // 1. Primary: Interactive Always-on-Top Document Picture-in-Picture (Chrome / Edge / Brave / Arc)
    const dpip = (window as unknown as { documentPictureInPicture?: DocumentPiP }).documentPictureInPicture
    if (dpip && typeof dpip.requestWindow === 'function') {
      try {
        const win = await dpip.requestWindow({ width: 344, height: 186 })
        // Inject all loaded stylesheet rules + external font links with absolute hrefs so about:blank resolves cleanly
        Array.from(document.styleSheets).forEach((sheet) => {
          try {
            const cssText = Array.from(sheet.cssRules)
              .map((rule) => rule.cssText)
              .join('\n')
            const styleEl = win.document.createElement('style')
            styleEl.textContent = cssText
            win.document.head.appendChild(styleEl)
          } catch {
            if (sheet.href) {
              const linkEl = win.document.createElement('link')
              linkEl.rel = 'stylesheet'
              linkEl.href = sheet.href
              win.document.head.appendChild(linkEl)
            }
          }
        })
        win.document.title = 'KITTY — Floating Timer'
        win.document.body.className = 'pip-body'
        const rootEl = win.document.createElement('div')
        rootEl.id = 'pip-root'
        win.document.body.appendChild(rootEl)

        win.addEventListener('pagehide', () => {
          setPipWindow(null)
        })
        setPipWindow(win)
        return
      } catch {
        // Fall through to Video PiP
      }
    }

    // 2. Fallback: Universal OS Always-on-Top Video Picture-in-Picture (Safari / Firefox)
    if (!videoPipRef.current) {
      videoPipRef.current = new VideoPipController()
    }
    if (videoPipRef.current.isSupported()) {
      const ok = await videoPipRef.current.open(
        {
          phase: timer.phase,
          running: timer.running,
          secondsLeft: timer.secondsLeft,
          completedToday: timer.stats.completed
        },
        timer.toggle,
        () => setVideoPipActive(false)
      )
      if (ok) {
        setVideoPipActive(true)
        return
      }
    }

    // 3. Last resort (mobile browsers): compact mini card
    setCompactMode((prev) => !prev)
  }, [pipWindow, videoPipActive, timer])

  // Keyboard shortcuts (Space = start/pause, Esc = close modal)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.code === 'Space') {
        e.preventDefault()
        timer.toggle()
      } else if (e.code === 'Escape' && activeTab !== 'timer') {
        setActiveTab('timer')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [timer, activeTab])

  const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: 'timer', label: 'TIMER', icon: <BookNavIcon className="nav-pixel-icon" /> },
    { id: 'tasks', label: 'TASKS', icon: <TasksNavIcon className="nav-pixel-icon" /> },
    { id: 'stats', label: 'STATS', icon: <StatsNavIcon className="nav-pixel-icon" /> },
    { id: 'settings', label: 'SETTINGS', icon: <SettingsNavIcon className="nav-pixel-icon" /> }
  ]

  const pipMount = pipWindow && !pipWindow.closed ? pipWindow.document.getElementById('pip-root') : null

  return (
    <div className="page-shell">
      {compactMode ? (
        <div className="compact-stage">
          <MiniWidget
            phase={timer.phase}
            running={timer.running}
            secondsLeft={timer.secondsLeft}
            completedToday={timer.stats.completed}
            onToggle={timer.toggle}
            onSkip={timer.skip}
            onReset={timer.reset}
            onExpand={() => setCompactMode(false)}
          />
        </div>
      ) : (
        <main className="kitty-window" aria-label="KITTY Pomodoro">
          {/* Custom Dark Academia pixel titlebar */}
          <header className="window-titlebar">
            <div className="titlebar-brand">
              <CatTitleIcon className="titlebar-cat-icon" />
              <span className="titlebar-text">KITTY</span>
            </div>

            <div className="titlebar-controls">
              <button
                type="button"
                className={`chrome-pill-btn ${pipWindow || videoPipActive ? 'is-active' : ''}`}
                onClick={openMiniWidget}
                title="Pop out always-on-top floating timer (stays visible over other tabs & apps)"
                aria-label="Toggle always-on-top floating timer"
              >
                <MiniModeIcon className="chrome-svg" />
                <span>{pipWindow || videoPipActive ? 'FLOATING' : 'FLOAT'}</span>
              </button>
              <button
                type="button"
                className={`chrome-btn ${settings.rainOn ? 'is-active' : ''}`}
                onClick={() => updateSettings({ rainOn: !settings.rainOn })}
                title={settings.rainOn ? 'Turn rain sound off' : 'Turn rain sound on'}
                aria-label="Toggle rain sound"
              >
                <RainIcon active={settings.rainOn} className="chrome-svg" />
              </button>
            </div>
          </header>

          {/* Main body: Left Sidebar + Right Study Room & Bottom Bar */}
          <div className="window-body">
            <nav className="left-sidebar" aria-label="Primary navigation">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`sidebar-btn ${activeTab === item.id ? 'is-active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                  aria-current={activeTab === item.id ? 'page' : undefined}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>

            <div className="right-column">
              <div className="scene-wrapper">
                <SceneCanvas
                  phase={timer.phase}
                  running={timer.running}
                  secondsLeft={timer.secondsLeft}
                  rainOn={settings.rainOn}
                  onToggle={timer.toggle}
                  onSelectPhase={timer.selectPhase}
                  onPetKitty={handlePetKitty}
                />

                {activeTab === 'tasks' && (
                  <TasksModal
                    tasks={tasks}
                    onAdd={addTask}
                    onToggle={toggleTask}
                    onDelete={deleteTask}
                    onClearDone={clearDoneTasks}
                    onClose={() => setActiveTab('timer')}
                  />
                )}

                {activeTab === 'stats' && (
                  <StatsModal stats={timer.stats} onClose={() => setActiveTab('timer')} />
                )}

                {activeTab === 'settings' && (
                  <SettingsModal
                    settings={settings}
                    onChange={updateSettings}
                    onClose={() => setActiveTab('timer')}
                  />
                )}
              </div>

              {/* Bottom status bar */}
              <footer className="bottom-bar">
                <button
                  type="button"
                  className="today-pill"
                  onClick={() => setActiveTab('stats')}
                  title="View today's stats"
                >
                  <CrescentBadgeIcon filled className="today-moon-icon" />
                  <span>today&apos;s count: {timer.stats.completed}</span>
                </button>

                <div className="bottom-controls">
                  <button
                    type="button"
                    className="bottom-action-btn"
                    onClick={openMiniWidget}
                    title="Pop out always-on-top Mini Widget"
                    aria-label="Open Mini Widget"
                  >
                    <MiniModeIcon className="action-svg" />
                  </button>
                  <button
                    type="button"
                    className="bottom-action-btn"
                    onClick={timer.skip}
                    title="Skip to next phase"
                    aria-label="Skip phase"
                  >
                    <SkipIcon className="action-svg" />
                  </button>
                  <button
                    type="button"
                    className="bottom-action-btn"
                    onClick={timer.reset}
                    title="Reset timer"
                    aria-label="Reset timer"
                  >
                    <ResetIcon className="action-svg" />
                  </button>
                </div>
              </footer>
            </div>
          </div>
        </main>
      )}

      {pipMount &&
        createPortal(
          <MiniWidget
            phase={timer.phase}
            running={timer.running}
            secondsLeft={timer.secondsLeft}
            completedToday={timer.stats.completed}
            isPipWindow
            onToggle={timer.toggle}
            onSkip={timer.skip}
            onReset={timer.reset}
            onExpand={() => pipWindow?.close()}
          />,
          pipMount
        )}
    </div>
  )
}

export default App
