import { createStore } from './store'
import { settings } from './settings'
import { site } from '@/site'

export interface Usage { limit: number | null; left: number | null; per: string }
export interface User {
  phone: string; name: string; email: string; school: string; level_label: string; grade: string; plan: string; price: number; expires: string
  credits: number; usage: Record<string, Usage>; referral_code: string; referrals: number; unlimited: boolean
}
export interface Level { key: string; label: string; grades: string[] }
export interface Notice { text?: string; title?: string; ts?: number }

export class ApiError extends Error {
  constructor(message: string, public status: number, public data: Record<string, unknown> = {}) { super(message) }
}
const RK = 'fa_base_ok'
const clean = (u: string) => u.trim().replace(/\/+$/, '')
export const candidates = () => [...new Set([clean(settings.get().apiBase), ...site.servers].filter(Boolean))]
export const base = () => clean(settings.get().apiBase) || (() => { try { return localStorage.getItem(RK) || '' } catch { return '' } })() || site.servers[0]
/** Probes /healthz on each known address and remembers the first one that answers. */
export async function findServer(): Promise<string | null> {
  for (const c of candidates()) {
    try {
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 7000)
      const r = await fetch(c + '/healthz', { signal: ctl.signal }); clearTimeout(t)
      if (r.ok && (await r.json().catch(() => ({}))).ok) { try { localStorage.setItem(RK, c) } catch { /* */ } return c }
    } catch { /* try next */ }
  }
  return null
}

const KEY = 'fa_session_v1'
export const session = createStore<{ token: string; user: User | null }>(KEY, { token: '', user: null })
// (written straight away so "remember me" survives the app being killed)
export const signIn = (token: string, user: User) => { session.set({ token, user }); try { localStorage.setItem(KEY, JSON.stringify({ token, user })) } catch { /* */ } }
export const signOut = () => { session.set({ token: '', user: null }); try { localStorage.removeItem(KEY) } catch { /* */ } }

export async function api<T = unknown>(path: string, body?: unknown, method?: string, retried = false): Promise<T> {
  const tok = session.get().token
  const headers: Record<string, string> = {}
  if (tok) headers.Authorization = `Bearer ${tok}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  let r: Response
  try {
    r = await fetch(base() + path, { method: method ?? (body !== undefined ? 'POST' : 'GET'), headers, body: body !== undefined ? JSON.stringify(body) : undefined })
  } catch {
    if (!retried && !clean(settings.get().apiBase) && (await findServer())) return api<T>(path, body, method, true)
    throw new ApiError(`Can't reach the Fundo AI server (${base().replace(/^https?:\/\//, '')}). Check your internet, or set the server address below.`, 0)
  }
  if (!retried && [502, 503, 504].includes(r.status) && !clean(settings.get().apiBase)) {
    const f = await findServer()
    if (f && f !== base()) return api<T>(path, body, method, true)
  }
  if ([502, 503, 504].includes(r.status) && path.startsWith('/api/auth/')) throw new ApiError(`The server at ${base().replace(/^https?:\/\//, '')} is not running the Fundo AI backend (error ${r.status}). Set the correct server address below.`, r.status)
  let d: Record<string, unknown> = {}
  try { d = await r.json() } catch { /* not json */ }
  if (r.status === 401 && tok && !path.includes('/auth/')) signOut()
  if (!r.ok) throw new ApiError(String(d.error || `Something went wrong (${r.status}).`), r.status, d)
  return d as T
}
export const refreshMe = async () => { const d = await api<{ user: User; notices?: Notice[] }>('/api/me'); session.set({ user: d.user }); try { localStorage.setItem(KEY, JSON.stringify(session.get())) } catch { /* */ } return d }
