import { Capacitor } from '@capacitor/core'
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'
import { settings } from './settings'

const native = Capacitor.isNativePlatform()
const on = () => settings.get().haptics

export function tick() {            // light selection tick
  if (!on()) return
  if (native) Haptics.selectionStart().then(() => Haptics.selectionChanged()).then(() => Haptics.selectionEnd()).catch(() => {})
  else navigator.vibrate?.(8)
}
export function impact(style: 'light' | 'medium' | 'heavy' = 'light') {
  if (!on()) return
  const map = { light: ImpactStyle.Light, medium: ImpactStyle.Medium, heavy: ImpactStyle.Heavy }
  if (native) Haptics.impact({ style: map[style] }).catch(() => {})
  else navigator.vibrate?.(style === 'light' ? 10 : style === 'medium' ? 18 : 30)
}
export function success() {
  if (!on()) return
  if (native) Haptics.notification({ type: NotificationType.Success }).catch(() => {})
  else navigator.vibrate?.([12, 40, 12])
}

/** Wrong password: sharp triple buzz. */
export function error() {
  if (!on()) return
  if (native) {
    Haptics.notification({ type: NotificationType.Error }).catch(() => {})
    ;[110, 220, 330].forEach((d) => setTimeout(() => Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {}), d))
  } else navigator.vibrate?.([60, 40, 60, 40, 120])
}
/** Correct password: rising pulses ending in a success notification. */
export function unlock() {
  if (!on()) return
  if (native) {
    Haptics.impact({ style: ImpactStyle.Light }).catch(() => {})
    setTimeout(() => Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {}), 90)
    setTimeout(() => Haptics.impact({ style: ImpactStyle.Heavy }).catch(() => {}), 190)
    setTimeout(() => Haptics.notification({ type: NotificationType.Success }).catch(() => {}), 320)
  } else navigator.vibrate?.([10, 50, 22, 50, 40, 60, 14])
}

/** Light feedback on real taps only (click fires after a tap, never while scrolling or swiping). */
export function installGlobalHaptics() {
  document.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement | null)?.closest('button, a, [role="button"], [data-tap]')
    if (el && !el.hasAttribute('data-no-haptic')) tick()
  }, { passive: true })
}
