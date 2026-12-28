import { createStore } from './store'
export interface Msg { role: 'user' | 'assistant'; content: string }
export const chat = createStore<{ msgs: Msg[] }>('fa_chat_v1', { msgs: [] })
export const chatDraft = createStore('fa_draft', { text: '', n: 0 }, false)
