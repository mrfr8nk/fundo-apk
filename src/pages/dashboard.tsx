import { useEffect, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { motion } from 'motion/react'
import { BookOpenCheck, Code2, FileText, MessageCircle, Crown, Bell } from 'lucide-react'
import { Bot } from '@/components/bots'
import { refreshMe, session, type Notice } from '@/lib/api'
import { chatDraft } from '@/lib/chat'
import { impact } from '@/lib/haptics'

const NAMES: Record<string, string> = { chat: 'Chats', image: 'Images', pdf: 'PDFs', mock: 'Mock exams', voice: 'Voice' }
const QUICK = [
  { icon: MessageCircle, t: 'Ask a question', p: '', c: 'from-blue-500/35' },
  { icon: BookOpenCheck, t: 'Make revision notes', p: 'Make short revision notes on ', c: 'from-cyan-400/35' },
  { icon: FileText, t: 'Project outline', p: 'Plan a school project on ', c: 'from-emerald-400/35' },
  { icon: Code2, t: 'Build something', p: 'Write the code for a simple website that ', c: 'from-violet-400/35' },
] as const

export function DashboardPage() {
  const s = session.use(); const u = s.user
  const nav = useNavigate()
  const [notices, setNotices] = useState<Notice[]>([])
  useEffect(() => { refreshMe().then((d) => setNotices((d.notices ?? []).slice(-3).reverse())).catch(() => {}) }, [])
  if (!u) return null
  const hour = new Date().getHours()
  const hi = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  return (
    <div className="px-5 pb-8 pt-[calc(env(safe-area-inset-top,0px)+1.25rem)]">
      <motion.div className="flex items-center gap-3" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <motion.div animate={{ y: [0, -6, 0], rotate: [-4, 4, -4] }} transition={{ duration: 4, repeat: Infinity }}><Bot size={52} /></motion.div>
        <div><p className="text-xs font-semibold text-muted">{hi}</p><h1 className="font-display text-2xl font-black leading-tight">{u.name.split(' ')[0]} 👋</h1></div>
      </motion.div>

      <motion.section className="glass glass-tint relative mt-5 overflow-hidden rounded-[2rem] p-5" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="flex items-center justify-between">
          <div><p className="text-[11px] font-bold uppercase tracking-wider opacity-70">Your plan</p><p className="flex items-center gap-1.5 font-display text-2xl font-black"><Crown className="h-5 w-5" />{u.plan}</p></div>
          <div className="text-right"><p className="text-[11px] font-bold uppercase tracking-wider opacity-70">Credits</p><p className="font-display text-2xl font-black">{u.unlimited ? '∞' : u.credits}</p></div>
        </div>
        <p className="mt-1 text-xs opacity-75">{u.level_label} · {u.grade}{u.expires ? ` · until ${u.expires}` : ''}</p>
        <div className="mt-4 space-y-2.5">
          {Object.entries(u.usage ?? {}).filter(([, v]) => v.limit !== 0).map(([k, v], i) => {
            const pct = v.limit == null || v.left == null ? 100 : Math.max(0, Math.min(100, (v.left / v.limit) * 100))
            return (
              <div key={k}>
                <div className="mb-1 flex justify-between text-[11px] font-bold"><span>{NAMES[k] ?? k}</span><span className="opacity-80">{v.limit == null || v.left == null ? 'Unlimited' : `${v.left} / ${v.limit} left · ${v.per}`}</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-black/25"><motion.div className="h-full rounded-full bg-white" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ delay: 0.3 + i * 0.1, duration: 0.9, ease: 'easeOut' }} /></div>
              </div>
            )
          })}
        </div>
      </motion.section>

      <h2 className="mb-3 mt-7 font-display text-lg font-extrabold">What do you want to do?</h2>
      <div className="grid grid-cols-2 gap-3">
        {QUICK.map(({ icon: I, t, p, c }, i) => (
          <motion.button key={t} initial={{ opacity: 0, y: 24, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.25 + i * 0.07, type: 'spring', stiffness: 160, damping: 14 }} whileTap={{ scale: 0.94 }}
            onClick={() => { impact('light'); chatDraft.set({ text: p, n: chatDraft.get().n + 1 }); nav({ to: '/chat' }) }}
            className={`glass flex h-32 flex-col justify-between rounded-3xl bg-gradient-to-br ${c} to-transparent p-4 text-left`}>
            <span className="btn-brand flex h-10 w-10 items-center justify-center rounded-2xl"><I className="h-5 w-5" /></span><span className="text-sm font-extrabold leading-tight">{t}</span>
          </motion.button>
        ))}
      </div>

      {notices.length > 0 && (
        <section className="mt-7">
          <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-extrabold"><Bell className="h-4 w-4 text-brand" />Notices</h2>
          {notices.map((n, i) => <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.08 }} className="glass mb-2 rounded-2xl p-3 text-sm">{n.title && <b className="block">{n.title}</b>}{n.text}</motion.div>)}
        </section>
      )}
      <Link to="/chat" className="sr-only">Chat</Link>
    </div>
  )
}
