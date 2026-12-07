import { useEffect, useState } from 'react'
import { useHereStore } from '../../store/useHereStore'

export function useClock() {
  const offset = useHereStore((state) => state.researchOffset)
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const sync = () => setNow(Date.now())
    const timer = window.setInterval(sync, 1000)
    window.addEventListener('focus', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  return now + offset
}
