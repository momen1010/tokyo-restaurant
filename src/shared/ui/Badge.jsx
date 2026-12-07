const variants = {
    hot: 'bg-blood text-white',
    new: 'bg-blood-bright text-white',
    neutral: 'bg-coal-soft text-paper border border-coal-line',
  }
  
  export default function Badge({ variant = 'hot', children, className = '' }) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-pill px-2.5 py-1 text-cap font-bold leading-none shadow-1 ${variants[variant]} ${className}`}
      >
        {children}
      </span>
    )
  }