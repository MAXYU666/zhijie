import { useCallback, useEffect, useRef, useState } from 'react'
import Hero from './components/Hero'
import PhaseCard from './components/PhaseCard'
import Editable from './components/Editable'
import StairArt from './components/StairArt'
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

const Moon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a8.6 8.6 0 1 0 10.8 10.8Z" />
  </svg>
)

const Sun = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6" />
  </svg>
)

const GUIDE = [
  { k: '01', t: '点文字，就能改写', d: '志向、阶名、每一步和它的完成标志，都是可以直接改的字。' },
  { k: '02', t: '勾上，就算走过了', d: '每勾一步，顶部那一格就点亮，进度细线也跟着往前走。' },
  { k: '03', t: '导出，带走一份', d: '存成一份 JSON，换台电脑导回来，路还在原地。' },
]

export default function App() {
  const [plan, setPlan] = useState(loadPlan)
  const [theme, setTheme] = useState(loadTheme)
  const [hint, setHint] = useState('')
  const fileRef = useRef(null)
  const [headRef, headIn] = useReveal()
  const [artRef, artIn] = useReveal()
  const [guideRef, guideIn] = useReveal()
  const [pactRef, pactIn] = useReveal()

  const stats = planStats(plan)
  const left = daysLeft(plan.deadline)

  useEffect(() => savePlan(plan), [plan])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    saveTheme(theme)
  }, [theme])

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
        <div className="bar__inner">
          <a className="brand" href="#top" aria-label="回到页首">
            <span className="brand__mark" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="brand__name">志阶</span>
            <span className="brand__en">ASCENT</span>
          </a>

          <nav className="bar__links" aria-label="页面导航">
            <a className="bar__link" href="#path">
              路线
            </a>
            <a className="bar__link" href="#guide">
              用法
            </a>
            <a className="bar__link" href="#pact">
              规矩
            </a>
          </nav>

          <div className="bar__actions">
            <span className="bar__count">
              <b>{stats.done}</b> / {stats.total}
            </span>
            <button type="button" className="bar__btn" onClick={exportJson}>
              导出
            </button>
            <button type="button" className="bar__btn" onClick={() => fileRef.current?.click()}>
              导入
            </button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={importJson} />
            <button
              type="button"
              className="bar__icon"
              aria-label={theme === 'dark' ? '切换到浅色' : '切换到深色'}
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Moon /> : <Sun />}
            </button>
          </div>
        </div>
        <div className="bar__line" aria-hidden="true">
          <i style={{ width: `${stats.pct}%` }} />
        </div>
      </header>

      <div className="promo">
        <p>
          {plan.phases.length} 阶 {stats.total} 步，勾一步亮一格 —— 走到 {fmtDate(plan.deadline)}
          <a href="#guide">
            看怎么用 <span aria-hidden="true">›</span>
          </a>
        </p>
      </div>

      <Hero plan={plan} stats={stats} onChange={patchPlan} onExport={exportJson} />

      <main>
        <section className="section section--band" id="path">
          <div className="wrap">
            <div className={`section__head${headIn ? ' is-in' : ''}`} ref={headRef} data-reveal>
              <span className="kicker">The Path</span>
              <h2 className="section__title">
                把它拆成 {plan.phases.length} 阶，{stats.total} 步走完，就到了。
              </h2>
              <p className="section__note">
                每一阶只解决一件事，每一步都写得出「什么算完成」。点文字就能改，勾上就是走过了
                —— 改动只存在你自己的浏览器里。
              </p>
            </div>

            <div className={`section__art${artIn ? ' is-in' : ''}`} ref={artRef} data-reveal>
              <StairArt plan={plan} stats={stats} />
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

            <div className="path__foot">
              <button type="button" className="addPhase" onClick={addPhase}>
                <span aria-hidden="true">＋</span> 加一阶
              </button>
            </div>
          </div>
        </section>

        <section className="section" id="guide">
          <div className="wrap">
            <div className={`section__head${guideIn ? ' is-in' : ''}`} ref={guideRef} data-reveal>
              <span className="kicker kicker--dim">How it works</span>
              <h2 className="section__title">它只做三件事</h2>
            </div>
            <ul className="guide">
              {GUIDE.map((g) => (
                <li key={g.k}>
                  <span className="guide__k">{g.k}</span>
                  <h3 className="guide__t">{g.t}</h3>
                  <p className="guide__d">{g.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section section--band" id="pact">
          <div className="wrap">
            <div className={`section__head${pactIn ? ' is-in' : ''}`} ref={pactRef} data-reveal>
              <span className="kicker">The Pact</span>
              <h2 className="section__title">路上给自己定的规矩</h2>
              <p className="section__note">写下来，是为了在动摇的那天，有一句话可以照着做。</p>
            </div>

            <ul className="pact__list">
              {plan.rules.map((rule, i) => (
                <li key={i}>
                  <span className="pact__no">{String(i + 1).padStart(2, '0')}</span>
                  <Editable
                    value={rule}
                    multiline
                    placeholder="写一条你愿意遵守的规矩"
                    onChange={(v) => patchPlan({ rules: plan.rules.map((r, j) => (j === i ? v : r)) })}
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

            <div className="pact__foot">
              <button
                type="button"
                className="addPhase"
                onClick={() => patchPlan({ rules: [...plan.rules, '再加一条规矩（点我改写）'] })}
              >
                <span aria-hidden="true">＋</span> 加一条
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <div className="foot__top">
            <div className="foot__sign">
              <div className="foot__owner">
                <Editable
                  value={plan.owner}
                  placeholder="你的名字"
                  onChange={(v) => patchPlan({ owner: v })}
                />
              </div>
              <div className="foot__motto">
                <Editable
                  value={plan.signature}
                  multiline
                  placeholder="留一句话给自己"
                  onChange={(signature) => patchPlan({ signature })}
                />
              </div>
            </div>

            <div className="foot__col">
              <h4>这份计划</h4>
              <ul>
                <li>
                  <button type="button" onClick={exportJson}>
                    导出 JSON
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => fileRef.current?.click()}>
                    导入 JSON
                  </button>
                </li>
                <li>
                  <button type="button" onClick={doReset}>
                    回到最初那一版
                  </button>
                </li>
              </ul>
            </div>

            <div className="foot__col">
              <h4>关于</h4>
              <ul>
                <li>
                  <a href="#path">路线</a>
                </li>
                <li>
                  <a href="#pact">规矩</a>
                </li>
                <li>
                  <a href="https://github.com/MAXYU666/zhijie" target="_blank" rel="noreferrer">
                    GitHub 仓库
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="foot__bottom">
            <span>志阶 · 把志向写进步骤</span>
            <span className="dotSep" aria-hidden="true">
              ·
            </span>
            <span>由 ZCY 编写，仅用于个人学习，不商用</span>
            <div className="foot__meta">
              <span>{fmtDate(plan.startedAt)} 定下</span>
              <span className="dotSep" aria-hidden="true">
                ·
              </span>
              <span>
                {left === null
                  ? '目标日期待定'
                  : left >= 0
                    ? `离目标还有 ${left} 天`
                    : `已超期 ${Math.abs(left)} 天`}
              </span>
            </div>
          </div>
        </div>
      </footer>

      <div className={`toast${hint ? ' is-on' : ''}`} role="status" aria-live="polite">
        {hint}
      </div>
    </div>
  )
}
