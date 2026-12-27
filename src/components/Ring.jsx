export default function Ring({ pct, flags = [], size = 172, stroke = 4 }) {
  const half = size / 2
  const r = (size - stroke) / 2 - 1
  const c = 2 * Math.PI * r
  const offset = c * (1 - Math.min(100, Math.max(0, pct)) / 100)

  // 每一格代表一步：走过的点亮，没走的留白
  const ticks = flags.map((done, i) => {
    const a = (i / Math.max(1, flags.length)) * Math.PI * 2 - Math.PI / 2
    const rOuter = r - 13
    const rInner = rOuter - (done ? 7 : 4)
    return (
      <line
        key={i}
        x1={half + Math.cos(a) * rInner}
        y1={half + Math.sin(a) * rInner}
        x2={half + Math.cos(a) * rOuter}
        y2={half + Math.sin(a) * rOuter}
        stroke={done ? 'var(--gold)' : 'var(--line-2)'}
        strokeWidth={done ? 1.8 : 1.4}
        strokeLinecap="round"
        opacity={done ? 0.95 : 0.7}
      />
    )
  })

  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs>
          <linearGradient id="ringGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--gold-2)" />
            <stop offset="55%" stopColor="var(--gold)" />
            <stop offset="100%" stopColor="var(--gold-3)" />
          </linearGradient>
        </defs>
        <circle cx={half} cy={half} r={r} fill="none" stroke="var(--ring-track)" strokeWidth={stroke} />
        {ticks}
        <circle
          className="ring__bar"
          cx={half}
          cy={half}
          r={r}
          fill="none"
          stroke="url(#ringGold)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${half} ${half})`}
        />
      </svg>
      <div className="ring__inner">
        <div className="ring__num">
          {pct}
          <span>%</span>
        </div>
        <div className="ring__cap">已走完</div>
      </div>
    </div>
  )
}
