import { useEffect, useState } from 'react'
import { useHereStore } from '../../store/useHereStore'

export function usePulseClock() {
  const pulse = useHereStore((state) => state.activePulse)
  const reconcilePulse = useHereStore((state) => state.reconcilePulse)
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    if (!pulse) return
    let timer: number | undefined
    function sync() {
      window.clearTimeout(timer)
      const current = Date.now()
      setNow(current)
      reconcilePulse(current)
      if (pulse && current < pulse.endsAt) {
        const nextMinute = (pulse.endsAt - current) % 60_000 || 60_000
        const nextChange = current < pulse.startsAt ? pulse.startsAt - current : nextMinute
        timer = window.setTimeout(sync, nextChange)
      }
    }

    sync()
    window.addEventListener('pageshow', sync)
    window.addEventListener('focus', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pageshow', sync)
      window.removeEventListener('focus', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [pulse, reconcilePulse])

  return { pulse, now }
}
