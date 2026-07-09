import { readable } from 'svelte/store'

export type Route =
  | { name: 'capture' }
  | { name: 'history' }
  | { name: 'detail'; id: string }

function parseHash(hash: string): Route {
  if (hash.startsWith('#/detail/')) {
    return { name: 'detail', id: decodeURIComponent(hash.slice('#/detail/'.length)) }
  }
  if (hash === '#/history') return { name: 'history' }
  return { name: 'capture' }
}

export const route = readable<Route>(parseHash(location.hash), (set) => {
  const handler = () => set(parseHash(location.hash))
  window.addEventListener('hashchange', handler)
  return () => window.removeEventListener('hashchange', handler)
})

export function navigate(hash: string): void {
  if (location.hash === hash) {
    // Force an update even if the hash is unchanged.
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else {
    location.hash = hash
  }
}

export const go = {
  capture: () => navigate('#/capture'),
  history: () => navigate('#/history'),
  detail: (id: string) => navigate(`#/detail/${encodeURIComponent(id)}`),
}
