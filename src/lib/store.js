import { defaultPlan } from './defaultPlan'

const KEY = 'zhijie.plan.v1'
const THEME_KEY = 'zhijie.theme'

const clone = (obj) => JSON.parse(JSON.stringify(obj))

export function loadPlan() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return clone(defaultPlan)
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.phases)) return clone(defaultPlan)
    return parsed
  } catch {
    return clone(defaultPlan)
  }
}

export function savePlan(plan) {
  try {
    localStorage.setItem(KEY, JSON.stringify(plan))
  } catch {
    /* 存储满了或被禁用，站点仍可正常浏览 */
  }
}

export function resetPlan() {
  const fresh = clone(defaultPlan)
  savePlan(fresh)
  return fresh
}

export function loadTheme() {
  try {
    const t = localStorage.getItem(THEME_KEY)
    if (t === 'light' || t === 'dark') return t
  } catch {
    /* ignore */
  }
  return 'dark'
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    /* ignore */
  }
}

export const uid = () => Math.random().toString(36).slice(2, 9)

export function planStats(plan) {
  const steps = plan.phases.flatMap((p) => p.steps)
  const total = steps.length
  const done = steps.filter((s) => s.done).length
  const pct = total === 0 ? 0 : Math.round((done / total) * 100)
  return { total, done, pct }
}

export function daysLeft(deadline) {
  if (!deadline) return null
  const end = new Date(`${deadline}T23:59:59`)
  if (Number.isNaN(end.getTime())) return null
  const now = new Date()
  const diff = Math.ceil((end - now) / 86400000)
  return diff
}

export function fmtDate(d) {
  if (!d) return '—'
  const [y, m, day] = d.split('-')
  if (!y || !m || !day) return d
  return `${y}.${m}.${day}`
}
