import { Check, Gift, LogOut, Palette, Server, Vibrate, MessageCircle } from 'lucide-react'
import { motion } from 'motion/react'
import { useNavigate } from '@tanstack/react-router'
import { Bot } from '@/components/bots'
import { session, signOut } from '@/lib/api'
import { ACCENTS, applySettings, settings } from '@/lib/settings'
import { chat } from '@/lib/chat'
import { impact } from '@/lib/haptics'
import { site, waLink } from '@/site'
import { cn } from '@/lib/cn'

export function MePage() {
  const u = session.use().user; const s = settings.use(); const nav = useNavigate()
  const update = (p: Parameters<typeof settings.set>[0]) => { settings.set(p); applySettings() }
  if (!u) return null
  return (
    <div className="px-5 pb-8 pt-[calc(env(safe-area-inset-top,0px)+1.25rem)]">
      <motion.div className="glass flex items-center gap-4 rounded-[2rem] p-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Bot size={64} />
        <div className="min-w-0"><h1 className="truncate font-display text-xl font-black">{u.name}</h1><p className="truncate text-xs text-muted">+{u.phone} · {u.level_label} {u.grade}</p><p className="mt-1 inline-block rounded-full bg-brand/15 px-2.5 py-0.5 text-[11px] font-extrabold text-brand">{u.plan}</p></div>
      </motion.div>

      <section className="glass mt-4 rounded-3xl p-5">
        <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted"><Gift className="h-4 w-4" />Invite friends</h2>
        <p className="text-sm text-muted">Share your code. You have invited <b className="text-ink">{u.referrals}</b> so far.</p>
        <p className="mt-2 select-text rounded-2xl bg-black/25 px-4 py-3 text-center font-mono text-lg font-bold tracking-widest">{u.referral_code}</p>
      </section>

      <section className="glass mt-4 rounded-3xl p-5">
        <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted"><Palette className="h-4 w-4" />Appearance</h2>
        <div className="glass mb-4 inline-flex rounded-full p-1">{(['dark', 'light'] as const).map((t) => <button key={t} onClick={() => update({ theme: t })} className={cn('rounded-full px-6 py-2 text-xs font-bold capitalize', s.theme === t ? 'btn-brand' : 'text-muted')}>{t}</button>)}</div>
        <div className="flex gap-3">{ACCENTS.map((a) => <button key={a.id} aria-label={a.id} onClick={() => update({ accent: a.id })} style={{ background: a.color }} className={cn('press flex h-10 w-10 items-center justify-center rounded-full ring-offset-2 ring-offset-canvas', s.accent === a.id && 'ring-2 ring-ink')}>{s.accent === a.id && <Check className="h-5 w-5 text-white" />}</button>)}</div>
        <button onClick={() => { update({ haptics: !s.haptics }); if (!s.haptics) impact('medium') }} className="mt-5 flex w-full items-center gap-3 text-left"><Vibrate className="h-5 w-5 text-brand" /><span className="flex-1 text-sm font-semibold">Haptic feedback</span>
          <span className={cn('relative h-7 w-12 rounded-full transition-colors', s.haptics ? 'bg-brand' : 'bg-line')}><span className={cn('absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all', s.haptics ? 'left-[1.5rem]' : 'left-0.5')} /></span></button>
      </section>

      <a href={waLink()} target="_blank" rel="noreferrer" className="press glass mt-4 flex items-center gap-3 rounded-3xl p-4 text-sm font-bold"><MessageCircle className="h-5 w-5 text-ok" />Continue on WhatsApp<span className="ml-auto text-xs font-medium text-muted">{site.whatsappPretty}</span></a>

      <section className="glass mt-4 rounded-3xl p-5">
        <h2 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted"><Server className="h-4 w-4" />Server</h2>
        <input value={s.apiBase} onChange={(e) => settings.set({ apiBase: e.target.value })} placeholder={site.defaultApi} autoCapitalize="none" autoCorrect="off" spellCheck={false} className="glass h-12 w-full rounded-full bg-transparent px-4 font-mono text-xs outline-none" />
        <p className="mt-2 text-[11px] text-muted">Leave empty to use the default Fundo AI server.</p>
      </section>

      <button onClick={() => { impact('medium'); chat.set({ msgs: [] }); signOut(); nav({ to: '/' }) }} className="press glass mt-4 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-extrabold text-danger"><LogOut className="h-4 w-4" />Log out</button>
      <p className="mt-5 text-center text-[11px] text-muted">{site.name} · made by {site.creator}</p>
    </div>
  )
}
