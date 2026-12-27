import Editable from './Editable'
import Ring from './Ring'
import { daysLeft, fmtDate } from '../lib/store'

const pad = (n) => String(n).padStart(2, '0')

export default function Hero({ plan, stats, onChange }) {
  const left = daysLeft(plan.deadline)
  const steps = plan.phases.flatMap((p) => p.steps)
  const next = steps.find((s) => !s.done)

  return (
    <section className="hero" id="top">
      <div className="hero__glow" aria-hidden="true" />
      <div className="hero__grid" aria-hidden="true" />

      <div className="hero__inner">
        <div className="hero__eyebrow">
          <span className="hero__no">NO. {plan.id.replace(/^zhi-/, '')}</span>
          <span className="hero__rule" />
          <span>一份写进步骤的志向</span>
        </div>

        <h1 className="hero__title">
          <Editable
            value={plan.title}
            multiline
            placeholder="把你想做成的那件事写在这里"
            onChange={(title) => onChange({ title })}
          />
        </h1>

        <p className="hero__sub">
          <Editable
            value={plan.subtitle}
            multiline
            placeholder="它凭什么值得你花上一整段时间"
            onChange={(subtitle) => onChange({ subtitle })}
          />
        </p>

        <div className="hero__meta">
          <div className="metaItem">
            <div className="metaItem__k">起于</div>
            <div className="metaItem__v">
              <Editable value={fmtDate(plan.startedAt)} placeholder="2026.12.01" onChange={(v) => onChange({ startedAt: v.replace(/\./g, '-') })} />
            </div>
          </div>
          <div className="metaItem">
            <div className="metaItem__k">要在此前做到</div>
            <div className="metaItem__v">
              <Editable value={fmtDate(plan.deadline)} placeholder="2027.06.30" onChange={(v) => onChange({ deadline: v.replace(/\./g, '-') })} />
            </div>
          </div>
          <div className="metaItem">
            <div className="metaItem__k">还剩</div>
            <div className="metaItem__v">
              {left === null ? '—' : left >= 0 ? `${left} 天` : `超期 ${Math.abs(left)} 天`}
            </div>
          </div>
          <div className="metaItem">
            <div className="metaItem__k">已走完</div>
            <div className="metaItem__v">
              {pad(stats.done)} <span className="metaItem__of">/ {pad(stats.total)} 步</span>
            </div>
          </div>
        </div>

        {next && (
          <div className="hero__next">
            <span className="dot" aria-hidden="true" />
            <span className="hero__next-label">下一步</span>
            <strong>{next.text}</strong>
          </div>
        )}
      </div>

      <div className="hero__side">
        <Ring pct={stats.pct} flags={steps.map((s) => s.done)} />
      </div>

      <div className="hero__hint" aria-hidden="true">
        <span>往下</span>
        <i />
        <span>是路</span>
      </div>
    </section>
  )
}
