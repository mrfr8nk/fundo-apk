import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUp, Trash2 } from 'lucide-react'
import { Bot } from '@/components/bots'
import { api, ApiError, session } from '@/lib/api'
import { chat, chatDraft, type Msg } from '@/lib/chat'
import { impact, success, error } from '@/lib/haptics'
import { cn } from '@/lib/cn'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** Small safe markdown: escapes everything first, then adds bold, code and lists. */
function md(s: string) {
  const lines = esc(s).split('\n'); const out: string[] = []; let list = ''
  const close = () => { if (list) { out.push(`</${list}>`); list = '' } }
  for (const l0 of lines) {
    let l = l0.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/^#{1,4}\s*(.+)$/, '<b>$1</b>')
    const ul = /^\s*[-*•]\s+(.*)/.exec(l), ol = /^\s*\d+[.)]\s+(.*)/.exec(l)
    if (ul) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul' } out.push(`<li>${ul[1]}</li>`) }
    else if (ol) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol' } out.push(`<li>${ol[1]}</li>`) }
    else { close(); if (l.trim()) out.push(`<p>${l}</p>`) }
  }
  close(); return out.join('')
}

export function ChatPage() {
  const { msgs } = chat.use(); const d = chatDraft.use()
  const [text, setText] = useState(''); const [busy, setBusy] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const name = session.get().user?.name.split(' ')[0] ?? ''
  useEffect(() => { if (d.n) setText(d.text) }, [d.n])  // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [msgs.length, busy])

  const send = async (t = text) => {
    t = t.trim(); if (!t || busy) return
    impact('light'); setText('')
    const next: Msg[] = [...chat.get().msgs, { role: 'user', content: t }]
    chat.set({ msgs: next }); setBusy(true)
    try {
      const r = await api<{ reply: string }>('/api/chat', { messages: next.slice(-14), mode: 'smart' })
      chat.set({ msgs: [...chat.get().msgs, { role: 'assistant', content: r.reply }] }); success()
    } catch (e) {
      error(); chat.set({ msgs: [...chat.get().msgs, { role: 'assistant', content: `⚠️ ${(e as ApiError).message}` }] })
    } finally { setBusy(false) }
  }
  const SUG = ['Explain photosynthesis simply', 'Solve 2x + 5 = 17 step by step', 'Give me 5 tips to pass ZIMSEC Maths']
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-2 pt-[calc(env(safe-area-inset-top,0px)+1rem)]">
        <div className="flex items-center gap-3"><Bot size={40} /><div className="flex-1"><h1 className="font-display text-xl font-black leading-none">Fundo AI</h1><p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-ok"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ok" />online</p></div>
          {msgs.length > 0 && <button aria-label="Clear chat" onClick={() => chat.set({ msgs: [] })} className="press glass flex h-10 w-10 items-center justify-center rounded-full"><Trash2 className="h-4 w-4" /></button>}</div>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {msgs.length === 0 && (
          <motion.div className="mt-8 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.div className="inline-block" animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity }}><Bot size={96} /></motion.div>
            <h2 className="mt-3 font-display text-xl font-extrabold">Hi {name}, ask me anything</h2>
            <div className="mt-5 flex flex-col gap-2">{SUG.map((s, i) => <motion.button key={s} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.1 }} onClick={() => send(s)} className="press glass rounded-full px-4 py-3 text-sm font-semibold">{s}</motion.button>)}</div>
          </motion.div>
        )}
        <AnimatePresence initial={false}>
          {msgs.map((m, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 20 }} className={cn('mb-3 flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
              {m.role === 'user'
                ? <div className="btn-brand max-w-[85%] whitespace-pre-wrap rounded-3xl rounded-br-lg px-4 py-2.5 text-sm font-semibold">{m.content}</div>
                : <div className="glass msg max-w-[92%] select-text space-y-1.5 rounded-3xl rounded-bl-lg px-4 py-3 text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: md(m.content) }} />}
            </motion.div>
          ))}
        </AnimatePresence>
        {busy && <div className="glass mb-3 inline-block rounded-3xl rounded-bl-lg px-4 py-3"><span className="dot-typing"><span /><span /><span /></span></div>}
        <div ref={end} />
      </div>
      <div className="px-4 pb-[calc(env(safe-area-inset-bottom,0px)+5.75rem)]">
        <div className="glass glass-strong flex items-end gap-2 rounded-[1.75rem] p-1.5">
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={1} placeholder="Ask Fundo AI…" onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }}
            className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-3 text-[15px] outline-none placeholder:text-muted/70" />
          <motion.button whileTap={{ scale: 0.85 }} onClick={() => send()} disabled={!text.trim() || busy} aria-label="Send" className="btn-brand flex h-11 w-11 shrink-0 items-center justify-center rounded-full disabled:opacity-40"><ArrowUp className="h-5 w-5" /></motion.button>
        </div>
      </div>
    </div>
  )
}
