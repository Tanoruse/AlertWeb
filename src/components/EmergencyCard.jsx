import { useNavigate } from 'react-router-dom'

const SEVERITY_LABEL = {
  critical: 'CRITICAL',
  high: 'HIGH RISK',
  medium: 'MODERATE',
}

export default function EmergencyCard({ emergency }) {
  const navigate = useNavigate()
  const { id, title, subtitle, icon, severity, color } = emergency

  return (
    <button
      onClick={() => navigate(`/emergency/${id}`)}
      aria-label={`Open ${title} emergency guide`}
      className={`
        w-full text-left p-5 rounded-2xl
        bg-slate-900/80 border-2 transition-all duration-200
        card-${color} btn-press
        hover:bg-slate-800/80 active:bg-slate-800
        animate-fade-in
      `}
    >
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className={`flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-2xl icon-${color}`}>
          {icon}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h3 className="text-white font-bold text-xl leading-tight">{title}</h3>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full badge-${severity}`}>
              {SEVERITY_LABEL[severity]}
            </span>
          </div>
          <p className="text-slate-400 text-sm leading-snug">{subtitle}</p>
        </div>

        {/* Arrow */}
        <div className="flex-shrink-0 self-center text-slate-600">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
          </svg>
        </div>
      </div>
    </button>
  )
}
