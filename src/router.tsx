import { Outlet, createHashHistory, createRootRoute, createRoute, createRouter, useNavigate, useRouterState } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { App as CapApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import { Ambient } from '@/components/site/ambient'
import { Splash } from '@/components/site/splash'
import { TabBar } from '@/components/site/tabbar'
import { HomePage } from '@/pages/home'
import { AuthPage } from '@/pages/auth'
import { DashboardPage } from '@/pages/dashboard'
import { ChatPage } from '@/pages/chat'
import { MePage } from '@/pages/me'
import { session } from '@/lib/api'

const PRIVATE = ['/app', '/chat', '/me']

function Layout() {
  const [ready, setReady] = useState(false)
  const path = useRouterState({ select: (x) => x.location.pathname })
  const authed = !!session.use().token
  const nav = useNavigate()
  const priv = PRIVATE.includes(path)
  useEffect(() => {
    if (!ready) return
    if (priv && !authed) nav({ to: '/', replace: true })
    else if (authed && (path === '/' || path === '/auth')) nav({ to: '/app', replace: true })
  }, [ready, authed, path])  // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { document.getElementById('scroller')?.scrollTo({ top: 0 }) }, [path])
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const h = CapApp.addListener('backButton', () => { if (PRIVATE.includes(window.location.hash.replace('#', '').split('?')[0]) || window.location.hash === '#/' || window.location.hash === '') CapApp.minimizeApp(); else window.history.back() })
    return () => { h.then((x) => x.remove()) }
  }, [])
  return (
    <>
      <Ambient />
      <Splash onDone={() => setReady(true)} />
      <div id="scroller" className={`relative z-10 h-full overflow-x-hidden transition-opacity duration-500 ${path === '/chat' ? 'overflow-hidden' : 'overflow-y-auto'} ${priv && path !== '/chat' ? 'safe-bottom' : ''} ${ready ? 'opacity-100' : 'opacity-0'}`}>
        <div key={path} className={`page-in ${path === '/chat' ? 'h-full' : ''}`}><Outlet /></div>
      </div>
      {priv && authed && <TabBar />}
    </>
  )
}

const root = createRootRoute({ component: Layout })
const tree = root.addChildren([
  createRoute({ getParentRoute: () => root, path: '/', component: HomePage }),
  createRoute({ getParentRoute: () => root, path: '/auth', component: AuthPage, validateSearch: (q: Record<string, unknown>) => ({ m: q.m === 'signup' ? 'signup' : 'login' }) }),
  createRoute({ getParentRoute: () => root, path: '/app', component: DashboardPage }),
  createRoute({ getParentRoute: () => root, path: '/chat', component: ChatPage }),
  createRoute({ getParentRoute: () => root, path: '/me', component: MePage }),
])
export const router = createRouter({ routeTree: tree, history: createHashHistory() })
declare module '@tanstack/react-router' { interface Register { router: typeof router } }
