import { useParams, useNavigate } from 'react-router-dom'
import StepCard from '../components/StepCard'
import emergencies from '../data/emergencies.json'

const SEVERITY_LABEL = { critical: 'CRITICAL', high: 'HIGH RISK', medium: 'MODERATE' }

export default function EmergencyDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const emergency = emergencies.find(e => e.id === id)

  if (!emergency) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-slate-950 px-5 text-center">
        <span className="text-5xl mb-4">😕</span>
        <h2 className="text-white font-bold text-xl mb-2">Guide not found</h2>
        <button onClick={() => navigate('/')} className="mt-4 text-red-400 underline text-base">
          ← Back to home
        </button>
      </div>
    )
  }

  const { title, subtitle, icon, severity, color, callNumber, callMessage, fullSteps, avoid } = emergency

  const accentRing = { red: 'ring-red-500/40', orange: 'ring-orange-500/40', yellow: 'ring-yellow-500/40' }
  const callBg = { red: 'bg-red-950/60 border-red-500/40', orange: 'bg-orange-950/60 border-orange-500/40', yellow: 'bg-yellow-950/60 border-yellow-500/40' }
  const callText = { red: 'text-red-300', orange: 'text-orange-300', yellow: 'text-yellow-300' }
  const callBtn = { red: 'bg-red-600 hover:bg-red-500', orange: 'bg-orange-600 hover:bg-orange-500', yellow: 'bg-yellow-600 hover:bg-yellow-500' }

  return (
    <div className="min-h-dvh bg-slate-950 flex flex-col page-enter">
      {/* Sticky Header */}
      <header className="sticky top-0 z-20 bg-slate-950/95 backdrop-blur border-b border-slate-800/60 px-5 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            aria-label="Go back"
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center btn-press transition-colors"
          >
            <svg className="w-5 h-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-white font-bold text-lg leading-tight truncate">{title}</h1>
          </div>
          <button
            onClick={() => navigate(`/panic/${id}`)}
            className="flex-shrink-0 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold btn-press transition-colors"
          >
            Panic Mode
          </button>
        </div>
      </header>

      <main className="flex-1 px-5 py-6 flex flex-col gap-6 max-w-2xl mx-auto w-full">
        {/* Hero */}
        <div className="flex items-center gap-4">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl ring-2 ${accentRing[color] ?? 'ring-slate-700'} icon-${color}`}>
            {icon}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full badge-${severity}`}>
                {SEVERITY_LABEL[severity]}
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-snug">{subtitle}</p>
          </div>
        </div>

        {/* Call Emergency */}
        <div className={`rounded-2xl border-2 p-5 ${callBg[color] ?? callBg.red}`}>
          <div className="flex items-start gap-3 mb-4">
            <span className="text-2xl flex-shrink-0">📞</span>
            <div>
              <h3 className={`font-bold text-lg ${callText[color] ?? callText.red}`}>Call {callNumber}</h3>
              <p className="text-slate-300 text-sm mt-0.5">{callMessage}</p>
            </div>
          </div>
          <a
            href={`tel:${callNumber}`}
            className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl ${callBtn[color] ?? callBtn.red} text-white font-bold text-lg btn-press transition-colors`}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.01 21 3 13.99 3 5a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z"/>
            </svg>
            Call {callNumber} Now
          </a>
        </div>

        {/* Full Steps */}
        <section>
          <h2 className="text-white font-bold text-xl mb-4">Step-by-Step Instructions</h2>
          <div className="flex flex-col gap-3">
            {fullSteps.map(s => (
              <StepCard key={s.step} {...s} color={color} />
            ))}
          </div>
        </section>

        {/* What NOT to do */}
        <section>
          <h2 className="text-white font-bold text-xl mb-4 flex items-center gap-2">
            <span className="text-2xl">⛔</span>
            What NOT To Do
          </h2>
          <div className="flex flex-col gap-2">
            {avoid.map((item, i) => (
              <div
                key={i}
                className="flex gap-3 p-4 rounded-xl bg-slate-900/60 border border-slate-700/30"
              >
                <span className="text-red-400 flex-shrink-0 font-bold text-sm mt-0.5">✕</span>
                <p className="text-slate-300 text-sm leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Disclaimer */}
        <div className="text-center pb-4">
          <p className="text-slate-600 text-xs leading-relaxed">
            This guide is for reference purposes only and does not replace professional medical training.
            Always call emergency services in a life-threatening situation.
          </p>
        </div>
      </main>
    </div>
  )
}
