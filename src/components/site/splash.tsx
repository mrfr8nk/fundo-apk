import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Bot } from '@/components/bots'
import { tick, impact } from '@/lib/haptics'
import { site } from '@/site'

let shown = false
export function Splash({ onDone }: { onDone: () => void }) {
  const [visible, setVisible] = useState(!shown)
  const letters = site.name.split('')
  useEffect(() => {
    if (shown) { onDone(); return }
    shown = true
    const t: number[] = []
    letters.forEach((_, i) => t.push(window.setTimeout(tick, 500 + i * 90)))
    t.push(window.setTimeout(() => impact('medium'), 500 + letters.length * 90 + 60))
    t.push(window.setTimeout(() => setVisible(false), 2200))
    return () => t.forEach(clearTimeout)
  }, [])  // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AnimatePresence onExitComplete={onDone}>
      {visible && (
        <motion.div key="s" className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-canvas" exit={{ opacity: 0, scale: 1.08, filter: 'blur(14px)' }} transition={{ duration: 0.55 }}>
          <div className="ambient"><div className="orb orb-a" /><div className="orb orb-b" /><div className="orb orb-c" /></div>
          <motion.div className="relative z-10" initial={{ scale: 0.2, rotate: -20, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 150, damping: 11 }}>
            {[0, 0.5, 1].map((d) => <motion.span key={d} className="absolute -inset-3 rounded-full border border-brand/60" animate={{ scale: [1, 1.8], opacity: [0.7, 0] }} transition={{ duration: 1.8, repeat: Infinity, delay: d }} />)}
            <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}><Bot size={118} /></motion.div>
          </motion.div>
          <h1 className="relative z-10 mt-8 flex font-display text-5xl font-black">
            {letters.map((c, i) => <motion.span key={i} className="shine-text inline-block" initial={{ opacity: 0, y: 22, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: 0.5 + i * 0.09, duration: 0.45 }}>{c === ' ' ? '\u00a0' : c}</motion.span>)}
          </h1>
          <motion.p className="relative z-10 mt-3 text-sm font-semibold tracking-wide text-muted" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}>{site.tagline}</motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
