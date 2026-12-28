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
export const base = () => (settings.get().apiBase.trim() || site.defaultApi).replace(/\/+$/, '')

const KEY = 'fa_session_v1'
export const session = createStore<{ token: string; user: User | null }>(KEY, { token: '', user: null })
// (written straight away so "remember me" survives the app being killed)
export const signIn = (token: string, user: User) => { session.set({ token, user }); try { localStorage.setItem(KEY, JSON.stringify({ token, user })) } catch { /* */ } }
export const signOut = () => { session.set({ token: '', user: null }); try { localStorage.removeItem(KEY) } catch { /* */ } }

export async function api<T = unknown>(path: string, body?: unknown, method?: string): Promise<T> {
  const tok = session.get().token
  const headers: Record<string, string> = {}
  if (tok) headers.Authorization = `Bearer ${tok}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  let r: Response
  try {
    r = await fetch(base() + path, { method: method ?? (body !== undefined ? 'POST' : 'GET'), headers, body: body !== undefined ? JSON.stringify(body) : undefined })
  } catch { throw new ApiError('No connection. Check your internet and try again.', 0) }
  let d: Record<string, unknown> = {}
  try { d = await r.json() } catch { /* not json */ }
  if (r.status === 401 && tok && !path.includes('/auth/')) signOut()
  if (!r.ok) throw new ApiError(String(d.error || `Something went wrong (${r.status}).`), r.status, d)
  return d as T
}
export const refreshMe = async () => { const d = await api<{ user: User; notices?: Notice[] }>('/api/me'); session.set({ user: d.user }); try { localStorage.setItem(KEY, JSON.stringify(session.get())) } catch { /* */ } return d }
