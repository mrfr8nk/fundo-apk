import { Link, useRouterState } from '@tanstack/react-router'
import { Home, MessageCircle, User } from 'lucide-react'
import { motion } from 'motion/react'
import { cn } from '@/lib/cn'

const tabs = [{ to: '/app', label: 'Home', icon: Home }, { to: '/chat', label: 'Ask AI', icon: MessageCircle }, { to: '/me', label: 'Me', icon: User }] as const

export function TabBar() {
  const path = useRouterState({ select: (s) => s.location.pathname })
  return (
    <nav aria-label="Primary" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-6 pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)]">
      <div className="glass glass-strong pointer-events-auto flex w-full max-w-sm items-center justify-between rounded-full p-1.5">
        {tabs.map(({ to, label, icon: Icon }) => {
          const on = path === to
          return (
            <Link key={to} to={to} aria-label={label} className="relative flex h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-full">
              {on && <motion.span layoutId="tab-pill" className="glass glass-tint absolute inset-0 rounded-full" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <motion.span animate={on ? { y: [0, -4, 0], scale: [1, 1.2, 1] } : {}} transition={{ duration: 0.4 }} className="relative"><Icon className={cn('h-[21px] w-[21px]', on ? 'text-ink' : 'text-muted')} strokeWidth={on ? 2.4 : 2} /></motion.span>
              <span className={cn('relative text-[10px] font-semibold tracking-wide', on ? 'text-ink' : 'text-muted')}>{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
