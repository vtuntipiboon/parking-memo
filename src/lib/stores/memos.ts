import { writable } from 'svelte/store'
import type { ParkingMemo } from '../types'
import * as db from '../db'

const { subscribe, set } = writable<ParkingMemo[]>([])

let loaded = false

/** Load all memos from IndexedDB into the store. Idempotent. */
export async function loadMemos(): Promise<void> {
  const all = await db.getAllMemos()
  set(all)
  loaded = true
}

async function refresh(): Promise<void> {
  set(await db.getAllMemos())
}

export async function saveMemo(memo: ParkingMemo): Promise<void> {
  await db.saveMemo(memo)
  await refresh()
}

export async function deleteMemo(id: string): Promise<void> {
  await db.deleteMemo(id)
  await refresh()
}

export const memos = {
  subscribe,
  /** Trigger the initial load lazily (safe to call multiple times). */
  ensureLoaded(): void {
    if (!loaded) void loadMemos()
  },
}

export { getMemo } from '../db'
