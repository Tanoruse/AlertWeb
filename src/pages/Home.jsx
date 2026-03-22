import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import SearchBar from '../components/SearchBar'
import EmergencyCard from '../components/EmergencyCard'
import OfflineBanner from '../components/OfflineBanner'
import emergencies from '../data/emergencies.json'

// Ordered by severity priority
const SEVERITY_ORDER = { critical: 0, high: 1, medium: 2 }
const sorted = [...emergencies].sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity])

export default function Home() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    if (!query.trim()) return sorted
    const q = query.toLowerCase()
    return sorted.filter(e =>
      e.title.toLowerCase().includes(q) ||
      e.subtitle.toLowerCase().includes(q)
    )
  }, [query])

  const criticalCount = filtered.filter(e => e.severity === 'critical').length

  return (
    <div className="flex flex-col min-h-dvh bg-slate-950">
      <OfflineBanner />

      {/* Header */}
      <header className="px-5 pt-8 pb-4">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 rounded-xl bg-red-500 flex items-center justify-center shadow-lg shadow-red-500/30">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 5a1 1 0 0 1 1 1v4a1 1 0 0 1-2 0V8a1 1 0 0 1 1-1zm0 8a1.25 1.25 0 1 1 0 2.5A1.25 1.25 0 0 1 12 15z"/>
            </svg>
          </div>
          <div>
            <h1 className="text-white font-black text-2xl leading-none tracking-tight">AlertGuide</h1>
            <p className="text-slate-500 text-xs font-medium">Offline Emergency Reference</p>
          </div>
        </div>
      </header>

      {/* Panic Mode Button */}
      <div className="px-5 mb-6">
        <button
          onClick={() => {
            const first = sorted.find(e => e.severity === 'critical') || sorted[0]
            navigate(`/panic/${first.id}`)
          }}
          aria-label="Enter Panic Mode — large text, minimal instructions"
          className="
            w-full py-5 rounded-2xl
            bg-red-600 hover:bg-red-500 active:bg-red-700
            border-2 border-red-400/40
            btn-press shadow-xl shadow-red-900/50
            transition-colors duration-150
          "
        >
          <div className="flex items-center justify-center gap-3">
            <span className="text-2xl" role="img" aria-hidden="true">🚨</span>
            <div className="text-left">
              <div className="text-white font-black text-xl leading-tight">PANIC MODE</div>
              <div className="text-red-200 text-sm font-medium">Large text · Critical steps only</div>
            </div>
          </div>
        </button>
      </div>

      {/* Search */}
      <div className="px-5 mb-4">
        <SearchBar onSearch={setQuery} />
      </div>

      {/* Category label */}
      <div className="px-5 mb-3 flex items-center justify-between">
        <h2 className="text-slate-400 text-sm font-semibold uppercase tracking-widest">
          {query ? `Results (${filtered.length})` : 'Emergency Guides'}
        </h2>
        {!query && (
          <span className="text-xs text-red-400 font-medium">
            {criticalCount} critical
          </span>
        )}
      </div>

      {/* Cards */}
      <main className="flex-1 px-5 pb-8 flex flex-col gap-3">
        {filtered.length > 0 ? (
          filtered.map(emergency => (
            <EmergencyCard key={emergency.id} emergency={emergency} />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <span className="text-5xl mb-4">🔍</span>
            <p className="text-slate-400 text-lg font-medium">No results for "{query}"</p>
            <p className="text-slate-600 text-sm mt-1">Try searching: CPR, choking, burns…</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="px-5 py-4 border-t border-slate-800/50 text-center">
        <p className="text-slate-600 text-xs">
          For emergencies, always call <span className="text-white font-bold">911</span> first.
          This app is a reference guide, not medical advice.
        </p>
      </footer>
    </div>
  )
}
