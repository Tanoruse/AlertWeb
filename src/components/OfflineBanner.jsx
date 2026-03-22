import { useState, useEffect } from 'react'

export default function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(!navigator.onLine)

  useEffect(() => {
    const goOffline = () => setIsOffline(true)
    const goOnline = () => setIsOffline(false)
    window.addEventListener('offline', goOffline)
    window.addEventListener('online', goOnline)
    return () => {
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('online', goOnline)
    }
  }, [])

  if (!isOffline) return null

  return (
    <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 px-4 py-2.5 text-sm text-slate-300">
      <span className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0 animate-pulse" />
      <span>You're offline — all guides are available locally.</span>
    </div>
  )
}
