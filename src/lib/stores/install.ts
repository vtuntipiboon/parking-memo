import { writable } from 'svelte/store'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferredPrompt: BeforeInstallPromptEvent | null = null

/** Whether an install prompt is currently available (Chromium browsers). */
export const canInstall = writable(false)

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferredPrompt = e as BeforeInstallPromptEvent
    canInstall.set(true)
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    canInstall.set(false)
  })
}

export async function promptInstall(): Promise<void> {
  if (!deferredPrompt) return
  await deferredPrompt.prompt()
  await deferredPrompt.userChoice
  deferredPrompt = null
  canInstall.set(false)
}
