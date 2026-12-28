import { Link } from '@tanstack/react-router'
import { motion } from 'motion/react'
import { BookOpenCheck, Code2, FileText, Image as Img, Library, Mic, ChevronDown, Sparkles, GraduationCap, MessageCircle } from 'lucide-react'
import { useState } from 'react'
import { HoverBots, Mascot, Bot } from '@/components/bots'
import { site, waLink } from '@/site'
import { impact } from '@/lib/haptics'
import { cn } from '@/lib/cn'

const reveal = { initial: { opacity: 0, y: 34 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-40px' }, transition: { type: 'spring' as const, stiffness: 110, damping: 16 } }

const FEATURES = [
  { icon: MessageCircle, t: 'Ask anything', d: 'Step-by-step help for ZIMSEC and Cambridge subjects, in plain language.', c: 'from-blue-500/30' },
  { icon: BookOpenCheck, t: 'Mock exams', d: 'Built from real past papers with a marking scheme.', c: 'from-cyan-400/30' },
  { icon: FileText, t: 'School projects', d: 'A full 6-stage project written for you as a PDF.', c: 'from-emerald-400/30' },
  { icon: Code2, t: 'Build websites & bots', d: 'Describe it and Fundo AI writes working code.', c: 'from-violet-400/30' },
  { icon: Img, t: 'Images & posters', d: 'Create diagrams, posters and illustrations.', c: 'from-pink-400/30' },
  { icon: Mic, t: 'Voice replies', d: 'Listen to explanations when reading is a chore.', c: 'from-amber-400/30' },
  { icon: Library, t: 'Study library', d: 'Notes, past papers and textbooks by level and subject.', c: 'from-sky-400/30' },
] as const
const CHIPS = ['ZIMSEC', 'Cambridge', 'Primary', 'O Level', 'A Level', 'University', 'Past papers', 'Mock exams', 'Revision notes', 'Flash quizzes', 'School projects']
const FAQ = [
  ['Is it free?', 'Yes. Every account gets free daily chats, images and a PDF. Paid plans raise the limits.'],
  ['I already use Fundo AI on WhatsApp. Is it the same account?', 'Yes. Send “weblink” to the bot on WhatsApp, then enter the 6-digit code when you sign up. Your plan and credits carry over.'],
  ['Which exams does it cover?', 'ZIMSEC and Cambridge (IGCSE, O Level and A Level), plus Primary and University help.'],
]

export function HomePage() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="pb-16">
      {/* hero */}
      <section className="relative overflow-hidden px-5 pb-10 pt-[calc(env(safe-area-inset-top,0px)+1.25rem)]">
        <HoverBots />
        <motion.div className="relative z-10 flex items-center justify-between" initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
          <span className="inline-flex items-center gap-2 font-display text-lg font-black"><Bot size={34} />Fundo <span className="text-grad">AI</span></span>
          <Link to="/auth" search={{ m: 'login' }} className="press glass rounded-full px-4 py-2 text-xs font-extrabold">Log in</Link>
        </motion.div>

        <div className="relative z-10 mt-6 text-center">
          <motion.span className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-brand" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}><Sparkles className="h-3.5 w-3.5" />Your AI study partner</motion.span>
          <h1 className="mt-4 font-display text-[2.6rem] font-black italic leading-[1.05]">
            {['Learn.', 'Create.', 'Build.', 'Excel.'].map((w, i) => (
              <motion.span key={w} className={cn('inline-block pr-3', i % 2 ? 'text-grad' : '')} initial={{ opacity: 0, y: 30, rotateX: -60 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 0.3 + i * 0.12, type: 'spring', stiffness: 130, damping: 14 }}>{w}</motion.span>
            ))}
          </h1>
          <motion.p className="mx-auto mt-3 max-w-xs text-sm text-muted" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }}>Notes, mock exams, projects and a full study library, all in one app.</motion.p>
        </div>

        <div className="relative z-10 mt-4"><Mascot size={250} /></div>

        <motion.div className="relative z-10 mt-2 flex flex-col gap-3" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>
          <Link to="/auth" search={{ m: 'signup' }} onClick={() => impact('medium')} className="press btn-brand flex items-center justify-center gap-2 rounded-full py-4 text-base font-extrabold">Create free account</Link>
          <Link to="/auth" search={{ m: 'login' }} className="press glass flex items-center justify-center rounded-full py-4 text-base font-extrabold">I already have an account</Link>
        </motion.div>
      </section>

      {/* marquee */}
      <div className="overflow-hidden py-3" aria-hidden>
        <div className="marquee gap-3">{[...CHIPS, ...CHIPS].map((c, i) => <span key={i} className="glass mx-1.5 shrink-0 rounded-full px-4 py-2 text-xs font-bold">{c}</span>)}</div>
      </div>

      {/* stats */}
      <motion.section {...reveal} className="mx-5 mt-5 grid grid-cols-3 gap-2 text-center">
        {[['7', 'AI tools'], ['ZIMSEC', '+ Cambridge'], ['24/7', 'on WhatsApp too']].map(([a, b]) => <div key={b} className="glass rounded-3xl py-4"><p className="font-display text-xl font-black text-grad">{a}</p><p className="text-[11px] text-muted">{b}</p></div>)}
      </motion.section>

      {/* features */}
      <section className="mt-9 px-5">
        <motion.h2 {...reveal} className="font-display text-2xl font-extrabold">Everything you need to <span className="text-grad">excel</span></motion.h2>
        <div className="mt-4 grid gap-3">
          {FEATURES.map(({ icon: I, t, d, c }, i) => (
            <motion.div key={t} {...reveal} transition={{ ...reveal.transition, delay: (i % 3) * 0.06 }} whileTap={{ scale: 0.97 }} className={cn('glass relative overflow-hidden rounded-3xl bg-gradient-to-br to-transparent p-4', c)}>
              <div className="flex items-start gap-3">
                <motion.span className="btn-brand flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl" whileInView={{ rotate: [0, -12, 8, 0] }} transition={{ duration: 0.7, delay: 0.2 }}><I className="h-5 w-5" /></motion.span>
                <div><h3 className="font-display text-base font-extrabold">{t}</h3><p className="mt-0.5 text-sm text-muted">{d}</p></div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA band */}
      <motion.section {...reveal} className="glass glass-tint relative mx-5 mt-9 overflow-hidden rounded-[2rem] p-6 text-center">
        <GraduationCap className="mx-auto h-8 w-8" />
        <h2 className="mt-2 font-display text-xl font-extrabold">Start learning in 30 seconds</h2>
        <p className="mt-1 text-sm opacity-80">Sign up with your WhatsApp number. No card needed.</p>
        <Link to="/auth" search={{ m: 'signup' }} className="press mt-4 inline-block rounded-full bg-white px-7 py-3 text-sm font-extrabold text-[#0b2a7a]">Get started</Link>
      </motion.section>

      {/* faq */}
      <section className="mt-9 px-5">
        <motion.h2 {...reveal} className="font-display text-2xl font-extrabold">Questions</motion.h2>
        <div className="mt-3 space-y-2">
          {FAQ.map(([q, a], i) => (
            <motion.div key={q} {...reveal} className="glass overflow-hidden rounded-3xl">
              <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center gap-3 p-4 text-left"><span className="flex-1 text-sm font-bold">{q}</span><motion.span animate={{ rotate: open === i ? 180 : 0 }}><ChevronDown className="h-4 w-4" /></motion.span></button>
              <motion.div initial={false} animate={{ height: open === i ? 'auto' : 0, opacity: open === i ? 1 : 0 }} className="overflow-hidden"><p className="px-4 pb-4 text-sm text-muted">{a}</p></motion.div>
            </motion.div>
          ))}
        </div>
        <a href={waLink()} target="_blank" rel="noreferrer" className="press glass mt-4 flex items-center justify-center gap-2 rounded-full py-3.5 text-sm font-extrabold">Chat on WhatsApp · {site.whatsappPretty}</a>
        <p className="mt-6 text-center text-[11px] text-muted">Made by {site.creator} · with {site.partner}</p>
      </section>
    </div>
  )
}
