import { useCallback, useEffect, useRef, useState } from 'react'
import Hero from './components/Hero'
import PhaseCard from './components/PhaseCard'
import Editable from './components/Editable'
import { useReveal } from './lib/useReveal'
import {
  daysLeft,
  fmtDate,
  loadPlan,
  loadTheme,
  planStats,
  resetPlan,
  savePlan,
  saveTheme,
  uid,
} from './lib/store'

export default function App() {
  const [plan, setPlan] = useState(loadPlan)
  const [theme, setTheme] = useState(loadTheme)
  const [hint, setHint] = useState('')
  const fileRef = useRef(null)
  const [headRef, headIn] = useReveal()
  const [pactRef, pactIn] = useReveal()

  const stats = planStats(plan)
  const left = daysLeft(plan.deadline)

  useEffect(() => savePlan(plan), [plan])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    saveTheme(theme)
  }, [theme])

  /* 元素进入视口时轻轻浮上来（见 useReveal） */

  const flash = useCallback((text) => {
    setHint(text)
    window.setTimeout(() => setHint(''), 2200)
  }, [])

  const patchPlan = (patch) => setPlan((p) => ({ ...p, ...patch }))

  const patchPhase = (pid, patch) =>
    setPlan((p) => ({
      ...p,
      phases: p.phases.map((ph) => (ph.id === pid ? { ...ph, ...patch } : ph)),
    }))

  const stepAction = (pid, action) => {
    if (action.type === 'toggle') {
      const step = plan.phases.find((p) => p.id === pid)?.steps.find((s) => s.id === action.id)
      if (step && !step.done) {
        flash(`走完一步 · ${stats.done + 1} / ${stats.total}`)
      }
    }
    setPlan((p) => ({
      ...p,
      phases: p.phases.map((ph) => {
        if (ph.id !== pid) return ph
        if (action.type === 'toggle') {
          return {
            ...ph,
            steps: ph.steps.map((s) => (s.id === action.id ? { ...s, done: !s.done } : s)),
          }
        }
        if (action.type === 'remove') {
          return { ...ph, steps: ph.steps.filter((s) => s.id !== action.id) }
        }
        const key = action.type === 'text' ? 'text' : 'mark'
        return {
          ...ph,
          steps: ph.steps.map((s) => (s.id === action.id ? { ...s, [key]: action.value } : s)),
        }
      }),
    }))
  }

  const addStep = (pid) =>
    setPlan((p) => ({
      ...p,
      phases: p.phases.map((ph) =>
        ph.id === pid
          ? {
              ...ph,
              steps: [
                ...ph.steps,
                { id: uid(), text: '新的一步（点我改写）', mark: '写到能被检验为止', done: false },
              ],
            }
          : ph,
      ),
    }))

  const addPhase = () =>
    setPlan((p) => ({
      ...p,
      phases: [
        ...p.phases,
        {
          id: uid(),
          name: '新的阶段',
          note: '这一段要解决什么。',
          steps: [{ id: uid(), text: '新的一步（点我改写）', mark: '写到能被检验为止', done: false }],
        },
      ],
    }))

  const removePhase = (pid) => {
    if (plan.phases.length <= 1) return flash('至少留一阶。')
    if (!window.confirm('删掉这一阶，连同里面的所有步骤？')) return
    setPlan((p) => ({ ...p, phases: p.phases.filter((ph) => ph.id !== pid) }))
  }

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(plan, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `志阶-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    flash('已导出一份，收好它。')
  }

  const importJson = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result))
        if (!data || !Array.isArray(data.phases)) throw new Error('bad')
        setPlan(data)
        flash('已按这份数据重建。')
      } catch {
        flash('这个文件读不出步骤，换一份试试。')
      }
      if (fileRef.current) fileRef.current.value = ''
    }
    reader.readAsText(file)
  }

  const doReset = () => {
    if (!window.confirm('清空你改动过的内容，回到最初那一版？')) return
    setPlan(resetPlan())
    flash('回到起点了。')
  }

  return (
    <div className="shell">
      <header className="bar">
        <a className="brand" href="#top">
          <span className="brand__mark" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="brand__name">志阶</span>
          <span className="brand__en">ASCENT</span>
        </a>

        <div className="bar__right">
          <span className="bar__prog" title="已完成的步骤">
            {String(stats.done).padStart(2, '0')}
            <em>/ {String(stats.total).padStart(2, '0')}</em>
          </span>
          <button type="button" className="chip" onClick={exportJson}>
            导出
          </button>
          <button type="button" className="chip" onClick={() => fileRef.current?.click()}>
            导入
          </button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={importJson} />
          <button
            type="button"
            className="chip chip--icon"
            aria-label="切换深色 / 浅色"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? '◐' : '◑'}
          </button>
        </div>

        <div className="bar__line" aria-hidden="true">
          <i style={{ width: `${stats.pct}%` }} />
        </div>
      </header>

      <Hero plan={plan} stats={stats} onChange={patchPlan} />

      <main className="road">
        <div className={`road__head${headIn ? ' is-in' : ''}`} ref={headRef} data-reveal>
          <div className="kicker">THE PATH</div>
          <h2 className="road__title">
            把它拆成 {plan.phases.length} 阶，
            <br />
            {stats.total} 步走完，就到了。
          </h2>
          <p className="road__note">
            每一阶只解决一件事，每一步都写得出「什么算完成」。点文字就能改，勾上就是走过了
            —— 改动只存在你自己的浏览器里。
          </p>
        </div>

        <div className="phases">
          {plan.phases.map((phase, i) => (
            <PhaseCard
              key={phase.id}
              phase={phase}
              index={i}
              onPhaseChange={(patch) => patchPhase(phase.id, patch)}
              onStep={(action) => stepAction(phase.id, action)}
              onAddStep={() => addStep(phase.id)}
              onRemovePhase={() => removePhase(phase.id)}
            />
          ))}
        </div>

        <button type="button" className="addPhase" onClick={addPhase}>
          <span aria-hidden="true">＋</span> 加一阶
        </button>
      </main>

      <section className={`pact${pactIn ? ' is-in' : ''}`} ref={pactRef} data-reveal>
        <div className="kicker">THE PACT</div>
        <h2 className="pact__title">路上给自己定的规矩</h2>
        <ul className="pact__list">
          {plan.rules.map((rule, i) => (
            <li key={i}>
              <span className="pact__no">{String(i + 1).padStart(2, '0')}</span>
              <Editable
                value={rule}
                multiline
                placeholder="写一条你愿意遵守的规矩"
                onChange={(v) =>
                  patchPlan({ rules: plan.rules.map((r, j) => (j === i ? v : r)) })
                }
              />
              <button
                type="button"
                className="pact__del"
                aria-label="删掉这条规矩"
                onClick={() => patchPlan({ rules: plan.rules.filter((_, j) => j !== i) })}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="ghostBtn"
          onClick={() => patchPlan({ rules: [...plan.rules, '再加一条规矩（点我改写）'] })}
        >
          <span aria-hidden="true">＋</span> 加一条
        </button>
      </section>

      <footer className="foot">
        <div className="foot__sign">
          <span className="foot__owner">
            <Editable value={plan.owner} placeholder="你的名字" onChange={(v) => patchPlan({ owner: v })} />
          </span>
          <span className="foot__line" aria-hidden="true" />
          <span className="foot__date">{fmtDate(new Date().toISOString().slice(0, 10))} 定下</span>
        </div>
        <div className="foot__motto">
          <Editable
            value={plan.signature}
            multiline
            placeholder="留一句话给自己"
            onChange={(signature) => patchPlan({ signature })}
          />
        </div>
        <div className="foot__meta">
          <span>
            {left === null ? '目标日期待定' : left >= 0 ? `离目标还有 ${left} 天` : `已超期 ${Math.abs(left)} 天`}
          </span>
          <span className="dotSep" aria-hidden="true">·</span>
          <button type="button" className="linkBtn" onClick={doReset}>
            回到最初那一版
          </button>
        </div>
      </footer>

      <div className={`toast${hint ? ' is-on' : ''}`} role="status" aria-live="polite">
        {hint}
      </div>
    </div>
  )
}
