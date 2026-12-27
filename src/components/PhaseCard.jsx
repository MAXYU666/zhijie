import Editable from './Editable'
import { useReveal } from '../lib/useReveal'

const CN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十']

export default function PhaseCard({ phase, index, onPhaseChange, onStep, onAddStep, onRemovePhase }) {
  const total = phase.steps.length
  const done = phase.steps.filter((s) => s.done).length
  const pct = total === 0 ? 0 : (done / total) * 100
  const allDone = total > 0 && done === total
  const [ref, visible] = useReveal()

  return (
    <article
      ref={ref}
      className={`phase${allDone ? ' is-done' : ''}${visible ? ' is-in' : ''}`}
      data-reveal
    >
      <header className="phase__head">
        <div className="phase__lead">
          <div className="phase__idx">第 {CN[index] || index + 1} 阶</div>
          <div className="phase__title">
            <h2>
              <Editable
                value={phase.name}
                placeholder="这一阶叫什么"
                onChange={(name) => onPhaseChange({ name })}
              />
            </h2>
            <p>
              <Editable
                value={phase.note}
                multiline
                placeholder="这一段要解决什么"
                onChange={(note) => onPhaseChange({ note })}
              />
            </p>
          </div>
        </div>
        <div className="phase__meter">
          <div className="phase__count">
            <b>{done}</b> / {total}
          </div>
          <div className="phase__rail" aria-hidden="true">
            <i style={{ width: `${pct}%` }} />
          </div>
        </div>
      </header>

      <div className="steps__head" aria-hidden="true">
        <span />
        <span />
        <span>要做的事</span>
        <span>完成标志</span>
        <span />
      </div>

      <ol className="steps">
        {phase.steps.map((step, i) => (
          <li key={step.id} className={`step${step.done ? ' is-done' : ''}`}>
            <button
              type="button"
              className="step__box"
              aria-pressed={step.done}
              aria-label={step.done ? '取消完成' : '标记完成'}
              onClick={() => onStep({ type: 'toggle', id: step.id })}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12.6 9.4 18 20 6.8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <span className="step__no">{String(i + 1).padStart(2, '0')}</span>

            <div className="step__text">
              <Editable
                value={step.text}
                multiline
                placeholder="写下这一步要做的事"
                onChange={(text) => onStep({ type: 'text', id: step.id, value: text })}
              />
            </div>

            <div className="step__mark">
              <span className="step__mark-k">完成标志</span>
              <Editable
                value={step.mark}
                multiline
                placeholder="写到能被检验为止"
                onChange={(mark) => onStep({ type: 'mark', id: step.id, value: mark })}
              />
            </div>

            <button
              type="button"
              className="step__del"
              aria-label="删除这一步"
              onClick={() => onStep({ type: 'remove', id: step.id })}
            >
              ×
            </button>
          </li>
        ))}
      </ol>

      <div className="phase__foot">
        <button type="button" className="ghostBtn" onClick={onAddStep}>
          <span aria-hidden="true">＋</span> 再加一步
        </button>
        <button type="button" className="ghostBtn ghostBtn--warn" onClick={onRemovePhase}>
          删掉这一阶
        </button>
      </div>
    </article>
  )
}
