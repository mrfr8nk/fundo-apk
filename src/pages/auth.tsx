import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Phone, User as UserIcon, GraduationCap, Gift, KeyRound } from 'lucide-react'
import { Bot } from '@/components/bots'
import { api, signIn, ApiError, findServer, base, type Level, type User } from '@/lib/api'
import { settings } from '@/lib/settings'
import { Server } from 'lucide-react'
import { error, unlock, tick } from '@/lib/haptics'
import { cn } from '@/lib/cn'

const FALLBACK: Level[] = [
  { key: 'primary', label: 'Primary', grades: ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7'] },
  { key: 'olevel', label: 'O Level', grades: ['Form 1', 'Form 2', 'Form 3', 'Form 4'] },
  { key: 'alevel', label: 'A Level', grades: ['Form 5', 'Form 6'] },
  { key: 'university', label: 'University', grades: ['Year 1', 'Year 2', 'Year 3', 'Year 4'] },
]

function Input({ icon: I, ...p }: { icon: typeof Lock } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <label className="glass mb-3 flex h-14 items-center gap-3 rounded-full px-4"><I className="h-5 w-5 shrink-0 text-brand" /><input {...p} className="h-full w-full bg-transparent text-[15px] font-semibold outline-none placeholder:font-medium placeholder:text-muted/70" /></label>
}

export function AuthPage() {
  const { m } = useSearch({ strict: false }) as { m?: string }
  const nav = useNavigate()
  const [mode, setMode] = useState<'login' | 'signup'>(m === 'signup' ? 'signup' : 'login')
  const [levels, setLevels] = useState<Level[]>(FALLBACK)
  const [f, setF] = useState({ name: '', phone: '', password: '', level_type: 'olevel', grade: 'Form 1', referral: '', code: '' })
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [needCode, setNeedCode] = useState(false)
  const [ok, setOk] = useState(false)
  const [shake, setShake] = useState(0)
  const [srv, setSrv] = useState(false)
  const [srvUrl, setSrvUrl] = useState(settings.get().apiBase)
  const [srvMsg, setSrvMsg] = useState('')
  useEffect(() => { setMode(m === 'signup' ? 'signup' : 'login') }, [m])
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }))

  useEffect(() => { api<{ levels: Level[] }>('/api/config').then((c) => c.levels?.length && setLevels(c.levels)).catch(() => {}) }, [])
  const lv = levels.find((l) => l.key === f.level_type) ?? levels[0]
  useEffect(() => { if (lv && !lv.grades.includes(f.grade)) setF((x) => ({ ...x, grade: lv.grades[0] })) }, [lv, f.grade])

  const submit = async (e: FormEvent) => {
    e.preventDefault(); if (busy || ok) return
    setBusy(true); setErr('')
    try {
      const d = mode === 'login'
        ? await api<{ token: string; user: User }>('/api/auth/login', { phone: f.phone, password: f.password })
        : await api<{ token: string; user: User }>('/api/auth/signup', { ...f })
      setOk(true); unlock()
      setTimeout(() => { signIn(d.token, d.user); nav({ to: '/app' }) }, 900)
    } catch (x) {
      const a = x as ApiError
      setErr(a.message); if (a.data?.need_code) setNeedCode(true); if (a.status === 0 || a.status >= 500) setSrv(true)
      error(); setShake((n) => n + 1); setBusy(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-full max-w-md flex-col px-5 pb-12 pt-[calc(env(safe-area-inset-top,0px)+1rem)]">
      <button onClick={() => nav({ to: '/' })} aria-label="Back" className="press glass flex h-11 w-11 items-center justify-center rounded-full"><ArrowLeft className="h-5 w-5" /></button>
      <div className="mt-2 flex flex-col items-center text-center">
        <motion.div animate={ok ? { y: [0, -30, 0], rotate: [0, 360] } : { y: [0, -8, 0] }} transition={ok ? { duration: 0.8 } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}><Bot size={92} /></motion.div>
        <h1 className="mt-3 font-display text-3xl font-black"><AnimatePresence mode="wait"><motion.span key={mode} className="inline-block" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.18 }}>{mode === 'login' ? 'Welcome back' : 'Create your account'}</motion.span></AnimatePresence></h1>
        <p className="mt-1 text-sm text-muted">{mode === 'login' ? 'Log in with your WhatsApp number.' : 'Free: daily chats, images and a PDF.'}</p>
      </div>

      <div className="glass relative mx-auto mt-5 inline-flex w-full rounded-full p-1">
        <motion.span layout className="btn-brand absolute inset-y-1 w-[calc(50%-0.25rem)] rounded-full" animate={{ left: mode === 'login' ? '0.25rem' : '50%' }} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
        {(['login', 'signup'] as const).map((k) => <button key={k} onClick={() => { setMode(k); setErr(''); tick() }} className={cn('relative z-10 flex-1 rounded-full py-2.5 text-sm font-extrabold', mode === k ? '' : 'text-muted')}>{k === 'login' ? 'Log in' : 'Sign up'}</button>)}
      </div>

      <form key={shake} onSubmit={submit} className={cn('glass glass-strong mt-4 rounded-[2rem] p-4 transition-shadow', shake > 0 && err && 'shake bad-glow', ok && 'ok-glow')}>
        <AnimatePresence initial={false}>
          {mode === 'signup' && (
            <motion.div key="name" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <Input icon={UserIcon} value={f.name} onChange={set('name')} placeholder="Your name" autoComplete="name" required />
            </motion.div>
          )}
        </AnimatePresence>
        <Input icon={Phone} value={f.phone} onChange={set('phone')} placeholder="WhatsApp number e.g. 263771234567" inputMode="tel" autoComplete="username" required />
        <label className="glass mb-3 flex h-14 items-center gap-3 rounded-full px-4"><Lock className="h-5 w-5 shrink-0 text-brand" />
          <input value={f.password} onChange={set('password')} type={show ? 'text' : 'password'} placeholder="Password" minLength={6} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required className="h-full w-full bg-transparent text-[15px] font-semibold outline-none placeholder:font-medium placeholder:text-muted/70" />
          <button type="button" onClick={() => setShow(!show)} aria-label="Show password" className="text-muted">{show ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}</button></label>
        <AnimatePresence initial={false}>
          {mode === 'signup' && (
            <motion.div key="more" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="mb-3 flex gap-2">
                <label className="glass flex h-14 flex-1 items-center gap-2 rounded-full px-4"><GraduationCap className="h-5 w-5 shrink-0 text-brand" />
                  <select value={f.level_type} onChange={(e) => setF({ ...f, level_type: e.target.value })} className="h-full w-full bg-transparent text-sm font-semibold outline-none">{levels.map((l) => <option key={l.key} value={l.key} className="text-black">{l.label}</option>)}</select></label>
                <label className="glass flex h-14 flex-1 items-center rounded-full px-4">
                  <select value={f.grade} onChange={set('grade')} className="h-full w-full bg-transparent text-sm font-semibold outline-none">{(lv?.grades ?? []).map((g) => <option key={g} value={g} className="text-black">{g}</option>)}</select></label>
              </div>
              <Input icon={Gift} value={f.referral} onChange={set('referral')} placeholder="Invite code (optional)" autoCapitalize="none" />
              {needCode && <Input icon={KeyRound} value={f.code} onChange={set('code')} placeholder="6-digit code from WhatsApp" inputMode="numeric" maxLength={6} />}
            </motion.div>
          )}
        </AnimatePresence>
        <div className="min-h-5 px-2 pb-2 text-center text-sm font-bold text-danger" aria-live="polite">{err}</div>
        <button type="submit" disabled={busy || ok} className="press btn-brand flex h-14 w-full items-center justify-center gap-2 rounded-full text-base font-extrabold disabled:opacity-70">
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : null}{ok ? '✓ Welcome!' : mode === 'login' ? 'Log in' : 'Create account'}
        </button>
      </form>
      <div className="mt-4 text-center">
        <button onClick={() => setSrv(!srv)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted"><Server className="h-3.5 w-3.5" />Server: {base().replace(/^https?:\/\//, '')}</button>
        {srv && (
          <div className="glass mt-3 rounded-3xl p-3 text-left">
            <input value={srvUrl} onChange={(e) => setSrvUrl(e.target.value)} placeholder="https://your-fundo-server.com" autoCapitalize="none" autoCorrect="off" spellCheck={false} className="glass h-12 w-full rounded-full bg-transparent px-4 font-mono text-xs outline-none" />
            <div className="mt-2 flex gap-2">
              <button onClick={async () => { settings.set({ apiBase: srvUrl.trim() }); setSrvMsg('Testing…'); const ok = srvUrl.trim() ? await fetch(srvUrl.trim().replace(/\/+$/, '') + '/healthz').then((r) => r.json()).then((j) => !!j.ok).catch(() => false) : !!(await findServer()); setSrvMsg(ok ? '✓ Server is online. Try again.' : '✗ No Fundo AI server answered there.'); if (ok) setErr('') }} className="press btn-brand flex-1 rounded-full py-2.5 text-xs font-extrabold">Save and test</button>
              <button onClick={async () => { settings.set({ apiBase: '' }); setSrvUrl(''); setSrvMsg((await findServer()) ? '✓ Found a server automatically.' : '✗ No default server answered.') }} className="press glass flex-1 rounded-full py-2.5 text-xs font-extrabold">Auto-detect</button>
            </div>
            {srvMsg && <p className="mt-2 text-center text-xs font-semibold">{srvMsg}</p>}
          </div>
        )}
      </div>
      {needCode && mode === 'signup' && <p className="mt-3 text-center text-xs text-muted">This number already uses Fundo AI on WhatsApp. Send <b>weblink</b> to the bot to get your code.</p>}
    </div>
  )
}
