import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { cn } from '@/lib/cn'

/** A friendly little robot drawn in SVG so it can blink, bob and follow touches. */
export function Bot({ hue = 'blue', size = 80, className }: { hue?: 'blue' | 'cyan' | 'green' | 'violet'; size?: number; className?: string }) {
  const c = { blue: ['#2F7BFF', '#1B4DDB'], cyan: ['#22D3EE', '#0E8FB0'], green: ['#34D399', '#13966B'], violet: ['#A78BFA', '#6D4FE0'] }[hue]
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} aria-hidden>
      <defs>
        <linearGradient id={`g-${hue}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#CFE0FF" /></linearGradient>
        <radialGradient id={`v-${hue}`} cx=".5" cy=".4" r=".7"><stop offset="0" stopColor="#10285F" /><stop offset="1" stopColor="#050B1E" /></radialGradient>
      </defs>
      <line x1="50" y1="14" x2="50" y2="24" stroke={c[1]} strokeWidth="3" strokeLinecap="round" />
      <circle cx="50" cy="11" r="5" fill="#B6F25B" className="bot-ant" />
      <rect x="6" y="40" width="9" height="22" rx="4.5" fill={c[0]} />
      <rect x="85" y="40" width="9" height="22" rx="4.5" fill={c[0]} />
      <rect x="12" y="22" width="76" height="66" rx="30" fill={`url(#g-${hue})`} stroke={c[0]} strokeWidth="3" />
      <rect x="22" y="38" width="56" height="32" rx="16" fill={`url(#v-${hue})`} />
      <g className="bot-eyes"><ellipse cx="39" cy="53" rx="5" ry="7" fill="#7FF0FF" /><ellipse cx="61" cy="53" rx="5" ry="7" fill="#7FF0FF" /></g>
      <path d="M43 64 Q50 70 57 64" stroke="#7FF0FF" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <circle cx="26" cy="76" r="3" fill={c[0]} opacity=".5" /><circle cx="74" cy="76" r="3" fill={c[0]} opacity=".5" />
    </svg>
  )
}

const BOTS = [
  { hue: 'cyan', size: 56, x: '1%', y: '32%', depth: 26, dur: 5.2, delay: 0 },
  { hue: 'green', size: 46, x: '84%', y: '25%', depth: -34, dur: 6.4, delay: 0.6 },
  { hue: 'violet', size: 52, x: '82%', y: '51%', depth: 40, dur: 5.8, delay: 1.2 },
  { hue: 'blue', size: 40, x: '2%', y: '56%', depth: -22, dur: 7, delay: 0.3 },
  { hue: 'cyan', size: 34, x: '70%', y: '38%', depth: 30, dur: 6, delay: 0.9 },
] as const

/** Little bots hovering around the hero. They drift on their own and lean away from your finger / mouse. */
export function HoverBots({ className }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current; if (!el) return
    let raf = 0
    const move = (cx: number, cy: number) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        const nx = ((cx - r.left) / r.width - 0.5) * 2, ny = ((cy - r.top) / r.height - 0.5) * 2
        el.style.setProperty('--px', String(Math.max(-1, Math.min(1, nx)))); el.style.setProperty('--py', String(Math.max(-1, Math.min(1, ny))))
      })
    }
    const pm = (e: PointerEvent) => move(e.clientX, e.clientY)
    window.addEventListener('pointermove', pm, { passive: true })
    return () => { window.removeEventListener('pointermove', pm); cancelAnimationFrame(raf) }
  }, [])
  return (
    <div ref={box} className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} style={{ ['--px' as string]: 0, ['--py' as string]: 0 }} aria-hidden>
      {BOTS.map((b, i) => (
        <div key={i} className="absolute" style={{ left: b.x, top: b.y, transform: `translate(calc(var(--px) * ${b.depth}px), calc(var(--py) * ${b.depth}px))`, transition: 'transform .35s ease-out' }}>
          <motion.div initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.7 + i * 0.15, type: 'spring', stiffness: 150, damping: 12 }}>
            <motion.div animate={{ y: [0, -14, 0], rotate: [-5, 5, -5] }} transition={{ duration: b.dur, repeat: Infinity, ease: 'easeInOut', delay: b.delay }}>
              <Bot hue={b.hue} size={b.size} className="drop-shadow-[0_10px_18px_rgba(47,123,255,.45)]" />
            </motion.div>
          </motion.div>
        </div>
      ))}
    </div>
  )
}

/** The main mascot with a glowing disc. */
export function Mascot({ size = 260 }: { size?: number }) {
  return (
    <div className="relative mx-auto" style={{ width: size, height: size * 1.12 }}>
      <motion.div className="absolute inset-x-[6%] top-[10%] aspect-square rounded-full" style={{ background: 'radial-gradient(circle, color-mix(in srgb, var(--brand) 55%, transparent), transparent 68%)' }} animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }} transition={{ duration: 4, repeat: Infinity }} />
      <motion.img src="/mascot.png" alt="Fundo AI mascot" className="relative mx-auto h-full object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,.45)]" style={{ WebkitMaskImage: 'radial-gradient(ellipse 62% 60% at 50% 50%, #000 62%, transparent 100%)', maskImage: 'radial-gradient(ellipse 62% 60% at 50% 50%, #000 62%, transparent 100%)' }} initial={{ y: 40, opacity: 0, scale: 0.8 }} animate={{ y: [0, -12, 0], opacity: 1, scale: 1 }}
        transition={{ y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }, opacity: { duration: 0.6 }, scale: { type: 'spring', stiffness: 120, damping: 12 } }} />
    </div>
  )
}
