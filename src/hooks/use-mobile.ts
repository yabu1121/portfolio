import * as React from "react"

const MOBILE_BREAKPOINT = 768
const QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

/*
 * 画面が狭いか。effect の中で setState せず、matchMedia を外部の状態として読む
 * （React 19 の lint が effect 内の setState を止めるため）。サーバーでは false。
 */
const subscribe = (notify: () => void) => {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener("change", notify)
  return () => mql.removeEventListener("change", notify)
}

export function useIsMobile() {
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}
