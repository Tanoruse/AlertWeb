export default function StepCard({ step, title, detail, color = 'red' }) {
  const accentColors = {
    red: 'bg-red-500 text-white shadow-red-500/30',
    orange: 'bg-orange-500 text-white shadow-orange-500/30',
    yellow: 'bg-yellow-500 text-slate-900 shadow-yellow-500/30',
  }

  const borderColors = {
    red: 'border-red-500/20',
    orange: 'border-orange-500/20',
    yellow: 'border-yellow-500/20',
  }

  return (
    <div className={`flex gap-4 p-5 rounded-2xl bg-slate-900/60 border ${borderColors[color] ?? 'border-slate-700/30'} animate-slide-up`}>
      {/* Step number bubble */}
      <div className="flex-shrink-0">
        <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm shadow-lg ${accentColors[color] ?? accentColors.red}`}>
          {step}
        </div>
      </div>

      {/* Text content */}
      <div className="flex-1 min-w-0">
        <h4 className="text-white font-semibold text-base mb-1 leading-tight">{title}</h4>
        <p className="text-slate-300 text-sm leading-relaxed">{detail}</p>
      </div>
    </div>
  )
}
