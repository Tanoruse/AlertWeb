import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import emergencies from '../data/emergencies.json'

export default function PanicMode() {
  const { id } = useParams()
  const navigate = useNavigate()

  // Find the emergency; default to first critical one
  const emergency = emergencies.find(e => e.id === id)
    ?? emergencies.find(e => e.severity === 'critical')
    ?? emergencies[0]

  const steps = emergency?.panicSteps ?? []
  const [currentStep, setCurrentStep] = useState(0)
  const [showMenu, setShowMenu] = useState(false)

  const isFirst = currentStep === 0
  const isLast = currentStep === steps.length - 1

  const prev = useCallback(() => {
    if (!isFirst) setCurrentStep(s => s - 1)
  }, [isFirst])

  const next = useCallback(() => {
    if (!isLast) setCurrentStep(s => s + 1)
  }, [isLast])

  // Keyboard navigation
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next()
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') prev()
      if (e.key === 'Escape') navigate(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, navigate])

  // Swipe support
  useEffect(() => {
    let startX = null
    function onTouchStart(e) { startX = e.touches[0].clientX }
    function onTouchEnd(e) {
      if (startX === null) return
      const diff = startX - e.changedTouches[0].clientX
      if (Math.abs(diff) > 60) {
        if (diff > 0) next()
        else prev()
      }
      startX = null
    }
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [next, prev])

  if (!emergency) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-red-950 text-white">
        <p className="text-2xl font-bold">Guide not found</p>
      </div>
    )
  }

  const progress = ((currentStep + 1) / steps.length) * 100

  return (
    <div className="min-h-dvh bg-slate-950 flex flex-col select-none" role="main" aria-label="Panic Mode">
      {/* Top bar */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3">
        {/* Exit */}
        <button
          onClick={() => navigate(-1)}
          aria-label="Exit panic mode"
          className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors btn-press"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          <span className="text-sm font-medium">Exit</span>
        </button>

        {/* Title + emergency selector */}
        <div className="flex items-center gap-2">
          <span className="text-lg">{emergency.icon}</span>
          <button
            onClick={() => setShowMenu(m => !m)}
            className="text-white font-bold text-lg hover:text-red-400 transition-colors"
            aria-label="Switch emergency type"
          >
            {emergency.title}
            <span className="text-slate-500 ml-1 text-base">▾</span>
          </button>
        </div>

        {/* Call 911 */}
        <a
          href={`tel:${emergency.callNumber}`}
          className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white font-bold px-3 py-2 rounded-xl btn-press transition-colors text-sm"
          aria-label={`Call ${emergency.callNumber}`}
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.01 21 3 13.99 3 5a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z"/>
          </svg>
          {emergency.callNumber}
        </a>
      </div>

      {/* Emergency picker dropdown */}
      {showMenu && (
        <div className="mx-5 mb-2 bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden z-30 shadow-2xl">
          {emergencies.map(e => (
            <button
              key={e.id}
              onClick={() => {
                navigate(`/panic/${e.id}`, { replace: true })
                setCurrentStep(0)
                setShowMenu(false)
              }}
              className={`w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-slate-700 transition-colors border-b border-slate-700/50 last:border-0 ${e.id === id ? 'bg-slate-700/50' : ''}`}
            >
              <span className="text-xl">{e.icon}</span>
              <div>
                <div className="text-white font-semibold text-base">{e.title}</div>
                <div className="text-slate-400 text-xs">{e.subtitle}</div>
              </div>
              {e.id === id && <span className="ml-auto text-red-400">✓</span>}
            </button>
          ))}
        </div>
      )}

      {/* Progress bar */}
      <div className="px-5 mb-4">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
          <span>Step {currentStep + 1} of {steps.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-red-500 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
            role="progressbar"
            aria-valuenow={currentStep + 1}
            aria-valuemin={1}
            aria-valuemax={steps.length}
          />
        </div>
      </div>

      {/* Step content — main focus area */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-4">
        {/* Step number indicator */}
        <div className="w-14 h-14 rounded-full bg-red-600 flex items-center justify-center mb-6 shadow-xl shadow-red-900/50">
          <span className="text-white font-black text-2xl">{currentStep + 1}</span>
        </div>

        {/* Step text */}
        <p
          key={currentStep}
          className="text-white font-bold text-2xl sm:text-3xl text-center leading-relaxed max-w-sm animate-slide-up"
          style={{ fontSize: 'clamp(1.3rem, 5vw, 2rem)' }}
        >
          {steps[currentStep]}
        </p>

        {/* Swipe hint — only on first step */}
        {currentStep === 0 && steps.length > 1 && (
          <p className="mt-8 text-slate-600 text-sm animate-pulse-slow">
            Swipe or tap the arrows to continue →
          </p>
        )}
      </div>

      {/* Navigation */}
      <div className="px-5 pb-8 flex flex-col gap-3">
        {/* Step dots */}
        <div className="flex items-center justify-center gap-1.5 mb-2" aria-hidden="true">
          {steps.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentStep(i)}
              aria-label={`Go to step ${i + 1}`}
              className={`rounded-full transition-all duration-200 ${
                i === currentStep
                  ? 'w-6 h-2.5 bg-red-500'
                  : i < currentStep
                  ? 'w-2.5 h-2.5 bg-red-800'
                  : 'w-2.5 h-2.5 bg-slate-700'
              }`}
            />
          ))}
        </div>

        {/* Prev / Next buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={prev}
            disabled={isFirst}
            aria-label="Previous step"
            className="
              py-5 rounded-2xl font-bold text-xl
              bg-slate-800 hover:bg-slate-700 active:bg-slate-900
              disabled:opacity-30 disabled:pointer-events-none
              text-white border border-slate-700
              btn-press transition-colors
            "
          >
            ← Prev
          </button>
          <button
            onClick={next}
            disabled={isLast}
            aria-label="Next step"
            className="
              py-5 rounded-2xl font-bold text-xl
              bg-red-600 hover:bg-red-500 active:bg-red-700
              disabled:opacity-30 disabled:pointer-events-none
              text-white shadow-lg shadow-red-900/40
              btn-press transition-colors
            "
          >
            Next →
          </button>
        </div>

        {/* Done / Full Guide buttons */}
        {isLast && (
          <div className="grid grid-cols-2 gap-3 animate-fade-in">
            <button
              onClick={() => setCurrentStep(0)}
              className="py-4 rounded-2xl font-semibold text-base bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 btn-press transition-colors"
            >
              Restart
            </button>
            <button
              onClick={() => navigate(`/emergency/${emergency.id}`)}
              className="py-4 rounded-2xl font-semibold text-base bg-slate-700 hover:bg-slate-600 text-white border border-slate-600 btn-press transition-colors"
            >
              Full Guide
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
