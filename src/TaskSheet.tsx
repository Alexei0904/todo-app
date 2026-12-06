import { useState } from 'react'
import { motion } from 'framer-motion'
import type { Project, Task } from './types'

type Props = {
  task: Task
  subtasks: Task[]
  projects: Project[]
  onClose: () => void
  onSave: (patch: Partial<Task>) => void
  onDelete: () => void
  onToggleSub: (s: Task) => void
  onAddSub: (title: string) => void
  onDeleteSub: (s: Task) => void
}

export default function TaskSheet(p: Props) {
  const { task } = p
  const [title, setTitle] = useState(task.title)
  const [date, setDate] = useState(task.due_date ?? '')
  const [time, setTime] = useState(task.due_time?.slice(0, 5) ?? '')
  const [projectId, setProjectId] = useState(task.project_id ?? '')
  const [sub, setSub] = useState('')
  const [confirm, setConfirm] = useState(false)

  const close = () => {
    p.onSave({
      title: title.trim() || task.title,
      due_date: date || null,
      due_time: time || null,
      project_id: projectId || null,
    })
    p.onClose()
  }

  const addSub = () => {
    if (!sub.trim()) return
    p.onAddSub(sub.trim())
    setSub('')
  }

  return (
    <motion.div
      className="fixed inset-0 z-30 bg-black/60"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={close}
    >
      <motion.div
        onClick={(e) => e.stopPropagation()}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 320 }}
        className="absolute inset-x-0 bottom-0 mx-auto max-h-[88vh] max-w-xl overflow-y-auto rounded-t-3xl bg-[#2a2a2a] p-5"
      >
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mb-4 w-full bg-transparent text-2xl font-semibold outline-none"
        />

        <div className="mb-3 flex gap-3">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="flex-1 rounded-lg bg-white/10 px-3 py-2"
          />
          <input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="rounded-lg bg-white/10 px-3 py-2"
          />
        </div>

        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="mb-5 w-full rounded-lg bg-white/10 px-3 py-2"
        >
          <option value="">Eingang (kein Projekt)</option>
          {p.projects.map((pr) => (
            <option key={pr.id} value={pr.id}>
              {pr.name}
            </option>
          ))}
        </select>

        <div className="mb-2 text-sm text-gray-400">Unteraufgaben</div>
        {p.subtasks.map((s) => (
          <div key={s.id} className="flex items-center gap-3 border-b border-white/10 py-3">
            <button
              onClick={() => p.onToggleSub(s)}
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-90 ${
                s.done ? 'border-red-500 bg-red-500' : 'border-gray-400'
              }`}
            >
              {s.done && <span className="text-xs">✓</span>}
            </button>
            <span className={`flex-1 ${s.done ? 'text-gray-500 line-through' : ''}`}>{s.title}</span>
            <button onClick={() => p.onDeleteSub(s)} className="px-2 text-gray-500">
              ✕
            </button>
          </div>
        ))}
        <input
          value={sub}
          onChange={(e) => setSub(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addSub()}
          placeholder="+ Unteraufgabe hinzufügen"
          className="my-3 w-full bg-transparent py-2 outline-none placeholder:text-gray-500"
        />

        <div className="mt-4 flex items-center justify-between">
          {confirm ? (
            <button
              onClick={() => {
                p.onDelete()
                p.onClose()
              }}
              className="rounded-lg bg-red-700 px-4 py-2"
            >
              Wirklich löschen?
            </button>
          ) : (
            <button onClick={() => setConfirm(true)} className="px-2 py-2 text-red-400">
              Löschen
            </button>
          )}
          <button onClick={close} className="rounded-lg bg-white/10 px-5 py-2">
            Fertig
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}