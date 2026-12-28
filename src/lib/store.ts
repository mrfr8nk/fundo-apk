import { useSyncExternalStore } from 'react'

/** Tiny store with React hook; persisted to localStorage unless persist=false. */
export function createStore<T extends object>(key: string, initial: T, persist = true, serialize?: (s: T) => unknown) {
  let state: T = initial
  if (persist) {
    try { const raw = localStorage.getItem(key); if (raw) state = { ...initial, ...JSON.parse(raw) } } catch { /* ignore */ }
  }
  const subs = new Set<() => void>()
  let timer: number | undefined
  const save = () => { try { localStorage.setItem(key, JSON.stringify(serialize ? serialize(state) : state)) } catch { /* quota */ } }
  const get = () => state
  const set = (patch: Partial<T> | ((s: T) => Partial<T>)) => {
    state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
    if (persist) { clearTimeout(timer); timer = window.setTimeout(save, 1500) }   // debounced: results arrive in bursts
    subs.forEach((f) => f())
  }
  const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
  const use = () => useSyncExternalStore(subscribe, get, get)
  return { get, set, use }
}
