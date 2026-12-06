import { useState } from 'react'
import { supabase } from './supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const run = async (mode: 'in' | 'up') => {
    setError('')
    const creds = { email, password }
    const { error } =
      mode === 'in'
        ? await supabase.auth.signInWithPassword(creds)
        : await supabase.auth.signUp(creds)
    if (error) setError(error.message)
  }

  return (
    <div className="mx-auto max-w-sm px-6 pt-24">
      <h1 className="mb-6 text-4xl font-bold">Anmelden</h1>
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        type="email"
        placeholder="E-Mail"
        className="mb-3 w-full rounded-lg bg-white/10 px-4 py-3 outline-none"
      />
      <input
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        type="password"
        placeholder="Passwort (mind. 6 Zeichen)"
        className="mb-4 w-full rounded-lg bg-white/10 px-4 py-3 outline-none"
      />
      {error && <p className="mb-3 text-red-400">{error}</p>}
      <div className="flex gap-3">
        <button onClick={() => run('in')} className="flex-1 rounded-lg bg-red-700 py-3">
          Anmelden
        </button>
        <button onClick={() => run('up')} className="flex-1 rounded-lg bg-white/10 py-3">
          Registrieren
        </button>
      </div>
    </div>
  )
}