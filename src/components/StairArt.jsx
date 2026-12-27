import { useEffect, useState } from 'react'

/**
 * 主视觉：把整份计划画成一条能走上去的台阶。
 *
 * 一级台阶 = 一块踏面（平行四边形）+ 一块立面，用最省的等角投影手算，
 * 不依赖任何图片，跟着主题变量变色：勾掉的台阶是金色，没走的是玻璃质感。
 * 窄屏换一套更陡、更窄的投影参数，免得整条楼梯被压成一条细线。
 */
const WIDE = {
  w: 1000,
  h: 560,
  base: 462,
  x0: 120,
  runX: 34,
  runY: 2.2,
  rise: 20,
  depthX: 32,
  depthY: 14,
  landing: 20,
  labelY: 508,
  dot: 1,
  labels: true,
}

const NARROW = {
  w: 420,
  h: 470,
  base: 402,
  x0: 54,
  runX: 15.5,
  runY: 1.1,
  rise: 18.5,
  depthX: 15,
  depthY: 7,
  landing: 9,
  labelY: 432,
  dot: 0.72,
  labels: true,
}

const pt = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`

function Step({ t, p }) {
  return (
    <g>
      {t.riser > 0.5 && (
        <polygon
          points={[
            pt(t.front.x, t.front.y),
            pt(t.next.x, t.next.y),
            pt(t.next.x, t.next.y + t.riser),
            pt(t.front.x, t.front.y + t.riser),
          ].join(' ')}
          fill={t.done ? 'url(#stairGoldFace)' : 'var(--stair-riser)'}
        />
      )}
      <polygon
        points={[
          pt(t.front.x, t.front.y),
          pt(t.back.x, t.back.y),
          pt(t.backNext.x, t.backNext.y),
          pt(t.next.x, t.next.y),
        ].join(' ')}
        fill={t.done ? 'url(#stairGold)' : 'url(#stairGlass)'}
      />
      <line
        x1={t.front.x}
        y1={t.front.y}
        x2={t.next.x}
        y2={t.next.y}
        stroke={t.done ? 'var(--gold-2)' : 'var(--stair-edge)'}
        strokeWidth={1.3 * p.dot}
        strokeLinecap="round"
        opacity={t.done ? 0.9 : 1}
      />
      <line
        x1={t.back.x}
        y1={t.back.y}
        x2={t.backNext.x}
        y2={t.backNext.y}
        stroke="var(--stair-edge)"
        strokeWidth={0.8 * p.dot}
        opacity="0.4"
      />
    </g>
  )
}

function useNarrow() {
  const [narrow, setNarrow] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 700px)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 700px)')
    const on = () => setNarrow(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return narrow
}

export default function StairArt({ plan, stats }) {
  const p = useNarrow() ? NARROW : WIDE
  const phases = plan.phases
  const total = phases.reduce((n, s) => n + s.steps.length, 0) || 1

  /* 1. 排出每一级：真实台阶 + 阶间平台 */
  const levels = []
  let level = 0
  phases.forEach((phase, pi) => {
    phase.steps.forEach((step, si) => {
      level += 1
      levels.push({ key: `${phase.id}-${step.id}`, done: !!step.done, w: p.runX, level, kind: 'step' })
      if (si === phase.steps.length - 1 && pi < phases.length - 1) {
        levels.push({ key: `${phase.id}-landing`, done: false, w: p.landing, level, kind: 'landing' })
      }
    })
  })

  /* 2. 换算成屏幕坐标 */
  const totalRun = levels.reduce((n, l) => n + l.w, 0)
  const startX = p.x0 + (p.w - 2 * p.x0 - p.depthX - totalRun) / 2
  let cursor = startX
  let drift = 0

  const treads = levels.map((l, i) => {
    const front = { x: cursor, y: p.base - l.level * p.rise - drift }
    const from = i === 0 ? l.level - 1 : levels[i - 1].level
    const next = { x: front.x + l.w, y: front.y - (p.runY * l.w) / p.runX }
    const t = {
      key: l.key,
      kind: l.kind,
      done: l.done,
      front,
      next,
      riser: (l.level - from) * p.rise,
      back: { x: front.x + p.depthX, y: front.y + p.depthY },
      backNext: { x: next.x + p.depthX, y: next.y + p.depthY },
      midX: front.x + l.w / 2,
    }
    cursor += l.w
    drift += (p.runY * l.w) / p.runX
    return t
  })

  const first = treads[0]
  const last = treads[treads.length - 1]
  const nextStep = treads.find((t) => t.kind === 'step' && !t.done)
  const labelX = phases.map((phase) => {
    const mine = treads.filter((t) => t.kind === 'step' && t.key.startsWith(`${phase.id}-`))
    if (mine.length === 0) return p.w / 2
    return (mine[0].front.x + mine[mine.length - 1].front.x + p.runX) / 2
  })

  const midX = (first.front.x + last.next.x) / 2
  const midY = (first.front.y + last.next.y) / 2

  return (
    <svg
      className="stair"
      viewBox={`0 0 ${p.w} ${p.h}`}
      role="img"
      aria-label={`${phases.length} 阶 ${total} 步的阶梯，已走完 ${stats.done} 步`}
      preserveAspectRatio="xMidYMax meet"
    >
      <defs>
        <linearGradient id="stairGold" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--gold-3)" />
          <stop offset="52%" stopColor="var(--gold)" />
          <stop offset="100%" stopColor="var(--gold-2)" />
        </linearGradient>
        <linearGradient id="stairGoldFace" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--gold-3)" />
          <stop offset="100%" stopColor="var(--gold-3)" stopOpacity="0.62" />
        </linearGradient>
        <linearGradient id="stairGlass" gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="0" y2={p.base}>
          <stop offset="0%" stopColor="var(--stair-glass-hi)" />
          <stop offset="100%" stopColor="var(--stair-glass-lo)" />
        </linearGradient>
        <linearGradient id="stairGround" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--hair)" />
          <stop offset="100%" stopColor="transparent" />
        </linearGradient>
        <radialGradient id="stairGlow">
          <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.16" />
          <stop offset="52%" stopColor="var(--gold)" stopOpacity="0.05" />
          <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="stairFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="55%" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="stairFadeMask">
          <rect x="0" y={p.base} width={p.w} height={p.h - p.base} fill="url(#stairFade)" />
        </mask>
      </defs>

      {/* 背景里一团很淡的金光，跟着台阶的实际中点走 */}
      <ellipse
        cx={midX}
        cy={midY}
        rx={(last.next.x - first.front.x) * 0.62}
        ry={p.h * 0.46}
        fill="url(#stairGlow)"
      />

      {/* 地面 */}
      <line
        x1={p.x0 - 40}
        y1={p.base + 0.5}
        x2={p.w - p.x0 + 40}
        y2={p.base + 0.5}
        stroke="var(--hair-strong)"
        strokeWidth="1"
      />
      <rect
        x={p.x0 - 40}
        y={p.base}
        width={p.w - 2 * p.x0 + 80}
        height="26"
        fill="url(#stairGround)"
        opacity="0.5"
      />

      {/* 从最高一级往下画，近处的压住远处的 */}
      {[...treads].reverse().map((t) => (
        <Step key={t.key} t={t} p={p} />
      ))}

      {/* 踏面走上去的那条外轮廓：只描顶线，不描底部，免得地上多出一条斜线 */}
      <polyline
        points={[
          pt(first.front.x, first.front.y + p.rise),
          ...treads.map((t) => pt(t.front.x, t.front.y)),
          pt(last.next.x, last.next.y),
        ].join(' ')}
        fill="none"
        stroke="var(--stair-edge)"
        strokeWidth="1"
        opacity="0.4"
      />

      {/* 地面上的倒影 */}
      <g transform={`translate(0 ${2 * p.base}) scale(1 -1)`} opacity="0.16" mask="url(#stairFadeMask)">
        {[...treads].reverse().map((t) => (
          <Step key={`r-${t.key}`} t={t} p={p} />
        ))}
      </g>

      {/* 顶上一颗：走到这儿的位置 */}
      <g>
        <circle cx={last.midX} cy={last.front.y - 13 * p.dot} r={14 * p.dot} fill="var(--gold)" opacity="0.1" />
        <circle cx={last.midX} cy={last.front.y - 13 * p.dot} r={3.6 * p.dot} fill="var(--gold)" opacity="0.85" />
      </g>

      {/* 下一步：一颗悬在下一级上方的小灯 */}
      {nextStep && (
        <g className="stair__dot">
          <circle
            cx={nextStep.midX}
            cy={nextStep.front.y - 15 * p.dot}
            r={12 * p.dot}
            fill="var(--gold)"
            opacity="0.13"
          />
          <circle cx={nextStep.midX} cy={nextStep.front.y - 15 * p.dot} r={3.4 * p.dot} fill="var(--gold)" />
        </g>
      )}

      {phases.map((phase, i) => (
        <g key={phase.id} className="stair__label">
          <text x={labelX[i]} y={p.labelY} textAnchor="middle" className="stair__no">
            {String(i + 1).padStart(2, '0')}
          </text>
          <text x={labelX[i]} y={p.labelY + 19} textAnchor="middle" className="stair__name">
            {phase.name}
          </text>
          <text x={labelX[i]} y={p.labelY + 36} textAnchor="middle" className="stair__count">
            {phase.steps.filter((s) => s.done).length}/{phase.steps.length}
          </text>
        </g>
      ))}
    </svg>
  )
}
