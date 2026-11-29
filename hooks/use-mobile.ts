import * as React from "react"

const MOBILE_BREAKPOINT = 768

// Subscribe to screen size changes (browser only)
function subscribe(callback: () => void) {
  const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
  mql.addEventListener("change", callback)
  return () => mql.removeEventListener("change", callback)
}

// Current value in the browser
function getSnapshot() {
  return window.innerWidth < MOBILE_BREAKPOINT
}

// Value used on the server (no window there)
function getServerSnapshot() {
  return false
}

export function useIsMobile() {
  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}