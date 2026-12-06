import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

type Task = { id: string; title: string; date: string | null; done: boolean }
type Tab = 'Eingang' | 'Heute' | 'Demnächst' | 'Durchsuchen'

const fmt = (d: Date) => d.toLocaleDateString('sv-SE') // YYYY-MM-DD, lokale Zeit
const todayStr = () => fmt(new Date())

const label = (dateStr: string) =>
  new Date(dateStr + 'T12:00:00').toLocaleDateString('de-DE', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  })

function TaskRow({ task, onToggle }: { task: Task; onToggle: () => void }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 60 }}
      className="flex items-center gap-4 border-b border-white/10 py-4"
    >
      <button
        onClick={onToggle}
        className="h-7 w-7 shrink-0 rounded-full border-2 border-gray-400 active:scale-90 transition"
      />
      <div>
        <div className="text-lg">{task.title}</div>
        {task.date && <div className="text-sm text-green-500">{label(task.date)}</div>}
      </div>
    </motion.div>
  )
}

export default function App() {
  const [tab, setTab] = useState<Tab>('Eingang')
  const [tasks, setTasks] = useState<Task[]>([])
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')

  const open = tasks.filter((t) => !t.done)

  const addTask = () => {
    if (!title.trim()) return
    setTasks([
      ...tasks,
      { id: crypto.randomUUID(), title: title.trim(), date: date || null, done: false },
    ])
    setTitle('')
    setDate('')
    setAdding(false)
  }

  const complete = (id: string) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: true } : t)))

  const list = (items: Task[]) => (
    <AnimatePresence>
      {items.map((t) => (
        <TaskRow key={t.id} task={t} onToggle={() => complete(t.id)} />
      ))}
    </AnimatePresence>
  )

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return fmt(d)
  })

  return (
    <div className="mx-auto min-h-screen max-w-xl px-5 pb-32 pt-10">
      {tab === 'Eingang' && (
        <>
          <h1 className="mb-4 text-4xl font-bold">Eingang</h1>
          {list(open)}
        </>
      )}

      {tab === 'Heute' && (
        <>
          <h1 className="text-4xl font-bold">Heute</h1>
          <p className="mb-4 text-gray-400">
            {open.filter((t) => t.date === todayStr()).length} Aufgaben
          </p>
          {list(open.filter((t) => t.date === todayStr()))}
        </>
      )}

      {tab === 'Demnächst' && (
        <>
          <h1 className="mb-4 text-3xl font-bold">Demnächst</h1>
          {days.map((d) => (
            <div key={d} className="mb-6">
              <div className="mb-1 font-semibold">{label(d)}</div>
              {list(open.filter((t) => t.date === d))}
            </div>
          ))}
        </>
      )}

      {tab === 'Durchsuchen' && (
        <>
          <h1 className="mb-4 text-4xl font-bold">Durchsuchen</h1>
          <p className="text-gray-400">
            {tasks.filter((t) => t.done).length} erledigt · {open.length} offen
          </p>
        </>
      )}

      {/* Plus-Button */}
      <button
        onClick={() => setAdding(true)}
        className="fixed bottom-28 right-6 h-16 w-16 rounded-full bg-red-800 text-4xl shadow-lg active:scale-90 transition"
      >
        +
      </button>

      {/* Neue Aufgabe */}
      <AnimatePresence>
        {adding && (
          <motion.div
            initial={{ y: 300 }}
            animate={{ y: 0 }}
            exit={{ y: 300 }}
            className="fixed inset-x-0 bottom-0 z-20 mx-auto max-w-xl rounded-t-3xl bg-[#2a2a2a] p-5"
          >
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTask()}
              placeholder="Neue Aufgabe"
              className="mb-3 w-full bg-transparent text-xl outline-none"
            />
            <div className="flex items-center justify-between">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-lg bg-white/10 px-3 py-2"
              />
              <div className="flex gap-3">
                <button onClick={() => setAdding(false)} className="px-3 py-2 text-gray-400">
                  Abbrechen
                </button>
                <button onClick={addTask} className="rounded-lg bg-red-700 px-4 py-2">
                  Hinzufügen
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tab-Leiste */}
      <nav className="fixed inset-x-4 bottom-4 z-10 mx-auto flex max-w-xl justify-around rounded-full bg-[#333] p-2">
        {(['Eingang', 'Heute', 'Demnächst', 'Durchsuchen'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-3 py-3 text-sm transition ${
              tab === t ? 'bg-black/40 text-red-400' : 'text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </nav>
    </div>
  )
}