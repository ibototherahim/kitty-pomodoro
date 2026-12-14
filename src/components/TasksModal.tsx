import React, { useState } from 'react'
import type { Task } from '../lib/types'
import { TasksNavIcon } from './PixelIcons'

interface TasksModalProps {
  tasks: Task[]
  onAdd: (text: string) => void
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onClearDone: () => void
  onClose: () => void
}

type Filter = 'all' | 'active' | 'done'

export const TasksModal: React.FC<TasksModalProps> = ({
  tasks,
  onAdd,
  onToggle,
  onDelete,
  onClearDone,
  onClose
}) => {
  const [draft, setDraft] = useState('')
  const [filter, setFilter] = useState<Filter>('all')

  const filtered = tasks.filter((t) => {
    if (filter === 'active') return !t.done
    if (filter === 'done') return t.done
    return true
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = draft.trim()
    if (!clean) return
    onAdd(clean)
    setDraft('')
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section className="academia-modal" onClick={(e) => e.stopPropagation()} aria-label="Tasks">
        <header className="modal-header">
          <div className="modal-title-group">
            <TasksNavIcon className="modal-title-icon" />
            <h2>TASKS</h2>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close tasks">
            ×
          </button>
        </header>

        <form className="task-input-row" onSubmit={handleSubmit}>
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="add a study task..."
            maxLength={80}
          />
          <button type="submit" className="add-task-btn" aria-label="Add task">
            +
          </button>
        </form>

        <ul className="task-list">
          {filtered.length === 0 ? (
            <li className="task-empty">nothing here yet — cozy & clear.</li>
          ) : (
            filtered.map((task) => (
              <li key={task.id} className={`task-item ${task.done ? 'is-done' : ''}`}>
                <label className="task-check-label">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => onToggle(task.id)}
                  />
                  <span className="pixel-checkbox" aria-hidden="true">
                    {task.done ? '✓' : ''}
                  </span>
                  <span className="task-text">{task.text}</span>
                </label>
                <button
                  type="button"
                  className="task-delete-btn"
                  onClick={() => onDelete(task.id)}
                  aria-label={`Remove ${task.text}`}
                >
                  ×
                </button>
              </li>
            ))
          )}
        </ul>

        <footer className="task-footer">
          <div className="filter-group" role="tablist" aria-label="Filter tasks">
            {(['all', 'active', 'done'] as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={filter === f}
                className={`filter-btn ${filter === f ? 'is-active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="clear-done-btn"
            onClick={onClearDone}
            disabled={!tasks.some((t) => t.done)}
            title="Clear completed tasks"
          >
            clear done
          </button>
        </footer>
      </section>
    </div>
  )
}
