export function DndLogo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <svg
        width="44"
        height="44"
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="dnd-gradient-logo" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgb(147, 51, 234)" />
            <stop offset="100%" stopColor="rgb(168, 85, 247)" />
          </linearGradient>
        </defs>
        {/* D */}
        <path
          d="M4 8C4 5.79086 5.79086 4 8 4H14C20.6274 4 26 9.37258 26 16V28C26 34.6274 20.6274 40 14 40H8C5.79086 40 4 38.2091 4 36V8Z"
          fill="url(#dnd-gradient-logo)"
          opacity="0.95"
        />
        <path
          d="M10 12C10 10.8954 10.8954 10 12 10H14C17.3137 10 20 12.6863 20 16V28C20 31.3137 17.3137 34 14 34H12C10.8954 34 10 33.1046 10 32V12Z"
          fill="rgb(12, 7, 20)"
        />
        {/* N - Diamond shape */}
        <path d="M22 22L32 4L42 22L32 40L22 22Z" fill="url(#dnd-gradient-logo)" opacity="0.85" />
        <path d="M27 22L32 12L37 22L32 32L27 22Z" fill="rgb(12, 7, 20)" />
      </svg>
      <div className="flex flex-col">
        <span className="text-2xl font-bold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          DND
        </span>
        <span className="text-[10px] tracking-widest text-muted-foreground uppercase -mt-1">Follow System</span>
      </div>
    </div>
  )
}
