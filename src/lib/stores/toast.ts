import { writable } from 'svelte/store'

export type ToastKind = 'success' | 'error'

export interface ToastMessage {
  id: number
  text: string
  kind: ToastKind
}

export const toast = writable<ToastMessage | null>(null)

let counter = 0
let timer: ReturnType<typeof setTimeout> | undefined

export function showToast(text: string, kind: ToastKind = 'success'): void {
  if (timer) clearTimeout(timer)
  toast.set({ id: ++counter, text, kind })
  timer = setTimeout(() => toast.set(null), 2500)
}
