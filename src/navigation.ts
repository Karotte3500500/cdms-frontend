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

function pathname() {
  return window.location.pathname
}

export function usePathname() {
  return useSyncExternalStore(subscribe, pathname)
}

export function navigate(path: string) {
  if (window.location.pathname === path) return
  window.history.pushState(null, '', path)
  window.dispatchEvent(new Event(navigationEvent))
}

export const paths = {
  residents: '/residents',
  resident: (id: string) => `/residents/${encodeURIComponent(id)}`,
  garment: (id: string) => `/garments/${encodeURIComponent(id)}`,
}
