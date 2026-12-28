import { Capacitor } from '@capacitor/core'
import { StatusBar, Style } from '@capacitor/status-bar'
import { createStore } from './store'

export type Accent = 'fundo' | 'coral' | 'violet' | 'azure' | 'emerald' | 'amber'
export type Theme = 'dark' | 'light'
export const ACCENTS: { id: Accent; color: string }[] = [
  { id: 'fundo', color: '#2F7BFF' },
  { id: 'violet', color: '#8B7CFF' }, { id: 'azure', color: '#3DA5FF' }, { id: 'emerald', color: '#2ED3A0' },
  { id: 'coral', color: '#FF6B57' }, { id: 'amber', color: '#FFB340' },
]

export const settings = createStore('fa_settings_v1', {
  accent: 'fundo' as Accent, theme: 'dark' as Theme, haptics: true, apiBase: '',
})

export function applySettings() {
  const s = settings.get()
  document.documentElement.dataset.theme = s.theme
  document.documentElement.dataset.accent = s.accent
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', s.theme === 'dark' ? '#050B1E' : '#EDEFF5')
  if (Capacitor.isNativePlatform()) {
    StatusBar.setStyle({ style: s.theme === 'dark' ? Style.Dark : Style.Light }).catch(() => {})
    StatusBar.setBackgroundColor({ color: s.theme === 'dark' ? '#050B1E' : '#EDEFF5' }).catch(() => {})
  }
}
