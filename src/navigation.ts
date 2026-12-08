import { useSyncExternalStore } from 'react'

const navigationEvent = 'cdms:navigate'

function subscribe(listener: () => void) {
  window.addEventListener('popstate', listener)
  window.addEventListener(navigationEvent, listener)
  return () => {
    window.removeEventListener('popstate', listener)
    window.removeEventListener(navigationEvent, listener)
  }
}

function locationKey() {
  return `${window.location.pathname}${window.location.search}`
}

export function usePathname() {
  return useSyncExternalStore(subscribe, () => window.location.pathname)
}

export function useLocationKey() {
  return useSyncExternalStore(subscribe, locationKey)
}

export function navigate(path: string, options: { replace?: boolean } = {}) {
  if (locationKey() === path) return
  if (options.replace) window.history.replaceState(null, '', path)
  else window.history.pushState(null, '', path)
  window.dispatchEvent(new Event(navigationEvent))
}

export const paths = {
  scan: '/scan',
  residents: '/residents',
  resident: (id: string) => `/residents/${encodeURIComponent(id)}`,
  newGarment: (residentId: string) => `/residents/${encodeURIComponent(residentId)}/garments/new`,
  garment: (id: string) => `/garments/${encodeURIComponent(id)}`,
  editGarment: (id: string) => `/garments/${encodeURIComponent(id)}/edit`,
}
