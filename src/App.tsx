import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'
import { useTasks } from './useTasks'
import { useProjects } from './useProjects'
import type { Task } from './types'
import Login from './Login'
import TaskSheet from './TaskSheet'

type Tab = 'Eingang' | 'Heute' | 'Demnächst' | 'Durchsuchen'

const fmt = (d: Date) => d.toLocaleDateString('sv-SE')
const todayStr = () => fmt(new Date())

const label = (dateStr: string) =>
  new Date(dateStr + 'T12:00:00').toLocaleDateString('de-DE', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  })

function TaskRow({
  task,
  subs,
  projectName,
  onToggle,
  onOpen,
}: {
  task: Task
  subs: Task[]
  projectName?: string
  onToggle: () => void
  onOpen: () => void
}) {
  const overdue = task.due_date !== null && task.due_date < todayStr()
  const doneSubs = subs.filter((s) => s.done).length
  const when = [task.due_date ? label(task.due_date) : null, task.due_time?.slice(0, 5)]
    .filter(Boolean)
    .join(' · ')

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 60 }}
      className="flex items-start gap-4 border-b border-white/10 py-4"
    >
      <button
        onClick={onToggle}
        className="mt-1 h-7 w-7 shrink-0 rounded-full border-2 border-gray-400 transition active:scale-90"
      />
      <div className="flex-1 cursor-pointer" onClick={onOpen}>
        <div className="text-lg">{task.title}</div>
        <div className="flex items-center gap-3 text-sm">
          {when && <span className={overdue ? 'text-red-400' : 'text-green-500'}>{when}</span>}
          {subs.length > 0 && (
            <span className="text-gray-400">
              {doneSubs}/{subs.length}
            </span>
          )}
        </div>
      </div>
      {projectName && (
        <span className="mt-1 max-w-[30%] truncate text-sm text-gray-500">{projectName}</span>
      )}
    </motion.div>
  )
}

function Todo() {
  const { tasks, add, update, remove } = useTasks()
  const { projects, add: addProject, remove: removeProject } = useProjects()
  const [tab, setTab] = useState<Tab>('Eingang')
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [projectId, setProjectId] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [openProjectId, setOpenProjectId] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [newProject, setNewProject] = useState('')
  const [query, setQuery] = useState('')

  const today = todayStr()
  const subsOf = (id: string) => tasks.filter((t) => t.parent_id === id)
  const byDate = (a: Task, b: Task) =>
    (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999') ||
    (a.due_time ?? '99').localeCompare(b.due_time ?? '99')
  const open = tasks.filter((t) => !t.parent_id && !t.done).sort(byDate)
  const selected = tasks.find((t) => t.id === openId) ?? null
  const openProject = projects.find((p) => p.id === openProjectId) ?? null
  const projectName = (t: Task) => projects.find((p) => p.id === t.project_id)?.name ?? 'Eingang'

  const startAdd = () => {
    setProjectId(tab === 'Durchsuchen' && openProject ? openProject.id : '')
    setAdding(true)
  }

  const addTask = () => {
    if (!title.trim()) return
    add.mutate({
      title: title.trim(),
      due_date: date || null,
      due_time: date && time ? time : null,
      project_id: projectId || null,
    })
    setTitle('')
    setDate('')
    setTime('')
    setAdding(false)
  }

  const list = (items: Task[], showProject = true) => (
    <AnimatePresence>
      {items.map((t) => (
        <TaskRow
          key={t.id}
          task={t}
          subs={subsOf(t.id)}
          projectName={showProject ? projectName(t) : undefined}
          onToggle={() => update.mutate({ id: t.id, patch: { done: true } })}
          onOpen={() => setOpenId(t.id)}
        />
      ))}
    </AnimatePresence>
  )

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return fmt(d)
  })

  const todays = open.filter((t) => t.due_date && t.due_date <= today)
  const q = query.trim().toLowerCase()
  const matches = q
    ? tasks.filter((t) => !t.parent_id && t.title.toLowerCase().includes(q))
    : []

  const submitProject = () => {
    if (!newProject.trim()) return
    addProject.mutate(newProject.trim())
    setNewProject('')
  }

  return (
    <div className="mx-auto min-h-screen max-w-xl px-5 pb-32 pt-10">
      {tab === 'Eingang' && (
        <>
          <h1 className="mb-4 text-4xl font-bold">Eingang</h1>
          {list(
            open.filter((t) => !t.project_id),
            false
          )}
        </>
      )}

      {tab === 'Heute' && (
        <>
          <h1 className="text-4xl font-bold">Heute</h1>
          <p className="mb-4 text-gray-400">{todays.length} Aufgaben</p>
          {list(todays)}
        </>
      )}

      {tab === 'Demnächst' && (
        <>
          <h1 className="mb-4 text-3xl font-bold">Demnächst</h1>
          {days.map((d) => (
            <div key={d} className="mb-6">
              <div className="mb-1 font-semibold">{label(d)}</div>
              {list(open.filter((t) => t.due_date === d))}
            </div>
          ))}
        </>
      )}

      {tab === 'Durchsuchen' && openProject && (
        <>
          <button
            onClick={() => {
              setOpenProjectId(null)
              setConfirmDelete(false)
            }}
            className="mb-2 text-gray-400"
          >
            ‹ Durchsuchen
          </button>
          <h1 className="text-4xl font-bold">{openProject.name}</h1>
          <p className="mb-4 text-gray-400">
            {open.filter((t) => t.project_id === openProject.id).length} Aufgaben
          </p>
          {list(
            open.filter((t) => t.project_id === openProject.id),
            false
          )}
          <div className="mt-10">
            {confirmDelete ? (
              <button
                onClick={() => {
                  removeProject.mutate(openProject.id)
                  setOpenProjectId(null)
                  setConfirmDelete(false)
                }}
                className="rounded-lg bg-red-700 px-4 py-3"
              >
                Wirklich löschen? Aufgaben wandern in den Eingang
              </button>
            ) : (
              <button onClick={() => setConfirmDelete(true)} className="py-3 text-red-400">
                Projekt löschen
              </button>
            )}
          </div>
        </>
      )}

      {tab === 'Durchsuchen' && !openProject && (
        <>
          <h1 className="mb-4 text-4xl font-bold">Durchsuchen</h1>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Aufgaben suchen"
            className="mb-6 w-full rounded-xl bg-white/10 px-4 py-3 outline-none"
          />

          {q ? (
            <>
              {list(matches.filter((t) => !t.done))}
              {matches
                .filter((t) => t.done)
                .map((t) => (
                  <div
                    key={t.id}
                    onClick={() => update.mutate({ id: t.id, patch: { done: false } })}
                    className="cursor-pointer border-b border-white/10 py-4 text-gray-500 line-through"
                  >
                    {t.title}
                  </div>
                ))}
              {matches.length === 0 && <p className="text-gray-400">Nichts gefunden.</p>}
              {matches.some((t) => t.done) && (
                <p className="mt-3 text-sm text-gray-500">
                  Durchgestrichene antippen, um sie wiederherzustellen.
                </p>
              )}
            </>
          ) : (
            <>
              <div className="mb-2 text-sm text-gray-400">Projekte</div>
              {projects.map((p) => (
                <div
                  key={p.id}
                  onClick={() => setOpenProjectId(p.id)}
                  className="flex cursor-pointer items-center justify-between border-b border-white/10 py-4"
                >
                  <span className="text-lg">{p.name}</span>
                  <span className="text-gray-400">
                    {open.filter((t) => t.project_id === p.id).length}
                  </span>
                </div>
              ))}
              <input
                value={newProject}
                onChange={(e) => setNewProject(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submitProject()}
                placeholder="+ Neues Projekt"
                className="my-3 w-full bg-transparent py-2 outline-none placeholder:text-gray-500"
              />

              <p className="mb-6 mt-8 text-gray-400">
                {tasks.filter((t) => !t.parent_id && t.done).length} erledigt · {open.length} offen
              </p>
              <button
                onClick={() => supabase.auth.signOut()}
                className="rounded-lg bg-white/10 px-4 py-3"
              >
                Abmelden
              </button>
            </>
          )}
        </>
      )}

      <button
        onClick={startAdd}
        className="fixed bottom-28 right-6 h-16 w-16 rounded-full bg-red-800 text-4xl shadow-lg transition active:scale-90"
      >
        +
      </button>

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
            <div className="mb-3 flex gap-2">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-lg bg-white/10 px-3 py-2"
              />
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="rounded-lg bg-white/10 px-3 py-2"
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="min-w-0 flex-1 rounded-lg bg-white/10 px-3 py-2"
              >
                <option value="">Eingang</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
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

      <AnimatePresence>
        {selected && (
          <TaskSheet
            key={selected.id}
            task={selected}
            subtasks={subsOf(selected.id)}
            projects={projects}
            onClose={() => setOpenId(null)}
            onSave={(patch) => update.mutate({ id: selected.id, patch })}
            onDelete={() => remove.mutate(selected.id)}
            onToggleSub={(s) => update.mutate({ id: s.id, patch: { done: !s.done } })}
            onAddSub={(t) => add.mutate({ title: t, parent_id: selected.id })}
            onDeleteSub={(s) => remove.mutate(s.id)}
          />
        )}
      </AnimatePresence>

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

export default function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return null
  return session ? <Todo /> : <Login />
}