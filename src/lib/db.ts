import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { ParkingMemo } from './types'

interface ParkingMemoDB extends DBSchema {
  memos: {
    key: string
    value: ParkingMemo
    indexes: { 'by-date': number }
  }
}

const DB_NAME = 'parking-memo-db'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<ParkingMemoDB>> | null = null

function getDB(): Promise<IDBPDatabase<ParkingMemoDB>> {
  if (!dbPromise) {
    dbPromise = openDB<ParkingMemoDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore('memos', { keyPath: 'id' })
        store.createIndex('by-date', 'createdAt')
      },
    })
  }
  return dbPromise
}

/** All memos, newest first. */
export async function getAllMemos(): Promise<ParkingMemo[]> {
  const db = await getDB()
  const memos = await db.getAllFromIndex('memos', 'by-date')
  return memos.reverse()
}

export async function getMemo(id: string): Promise<ParkingMemo | undefined> {
  const db = await getDB()
  return db.get('memos', id)
}

export async function saveMemo(memo: ParkingMemo): Promise<void> {
  const db = await getDB()
  await db.put('memos', memo)
}

export async function deleteMemo(id: string): Promise<void> {
  const db = await getDB()
  await db.delete('memos', id)
}
