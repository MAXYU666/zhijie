import puppeteer from 'puppeteer-core'
import fs from 'node:fs/promises'

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
const URL = process.env.URL || 'http://localhost:4173/'
const OUT = '.shots'

await fs.mkdir(OUT, { recursive: true })

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--hide-scrollbars', '--font-render-hinting=none'],
})

const errors = []

async function open(width, height, theme) {
  const page = await browser.newPage()
  await page.evaluateOnNewDocument(() => {
    try {
      localStorage.clear()
    } catch {
      /* ignore */
    }
  })
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewport({ width, height, deviceScaleFactor: 1.5 })
  await page.goto(URL, { waitUntil: 'networkidle0' })
  await page.evaluate((t) => {
    document.documentElement.dataset.theme = t
  }, theme)
  await page.evaluate(async () => {
    await document.fonts.ready
    const step = window.innerHeight * 0.7
    // 页面开了 scroll-behavior:smooth，必须显式 instant，否则连续滚动会叠加动画、停不满全页
    const max = document.documentElement.scrollHeight
    for (let y = 0; y <= max; y += step) {
      window.scrollTo({ top: y, behavior: 'instant' })
      await new Promise((r) => setTimeout(r, 130))
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
    await new Promise((r) => setTimeout(r, 600))
  })
  // 确认所有入场块都已触发，然后冻结动效再截图（避免截到动画中间帧）
  const pending = await page.evaluate(
    () => document.querySelectorAll('[data-reveal]:not(.is-in)').length
  )
  if (pending) console.log('WARN 未触发的入场块:', pending)
  await page.addStyleTag({
    content:
      '[data-reveal]{opacity:1!important;transform:none!important;transition:none!important}',
  })
  return page
}

async function el(page, sel, name) {
  const h = await page.$(sel)
  if (!h) return console.log('missing', sel)
  await h.screenshot({ path: `${OUT}/${name}.png` })
}

// 桌面
let page = await open(1440, 900, 'dark')
await page.screenshot({ path: `${OUT}/d-top.png` })
await el(page, '.hero', 'd-hero')
await el(page, '#path', 'd-path')
await el(page, '.section__art', 'd-art')
await el(page, '#guide', 'd-guide')
await el(page, '#pact', 'd-pact')
await el(page, '.foot', 'd-foot')
const geo = await page.evaluate(() => {
  const r = (s) => {
    const e = document.querySelector(s)
    if (!e) return null
    const b = e.getBoundingClientRect()
    return { x: Math.round(b.x), w: Math.round(b.width), h: Math.round(b.height) }
  }
  const h1 = document.querySelector('.hero__title')
  return {
    inner: r('.hero__inner'),
    stats: r('.hero__stats'),
    trace: r('.trace'),
    h1Lines: h1 ? Math.round(h1.getBoundingClientRect().height / parseFloat(getComputedStyle(h1).lineHeight)) : 0,
    h1H: Math.round(h1.getBoundingClientRect().height),
  }
})
// 勾选一处后的画面
await page.evaluate(() => document.querySelectorAll('.step__box')[1].click())
await new Promise((r) => setTimeout(r, 700))
await el(page, '.hero', 'd-hero-checked')
await el(page, '.section__art', 'd-art-checked')
await el(page, '#path', 'd-path-checked')
await page.close()

// 浅色
page = await open(1440, 900, 'light')
await page.screenshot({ path: `${OUT}/l-top.png` })
await el(page, '.hero', 'l-hero')
await el(page, '#path', 'l-path')
await el(page, '.section__art', 'l-art')
await el(page, '#guide', 'l-guide')
await el(page, '#pact', 'l-pact')
await el(page, '.foot', 'l-foot')
await page.close()

// 移动
page = await open(390, 844, 'dark')
await page.screenshot({ path: `${OUT}/m-top.png` })
await el(page, '.hero', 'm-hero')
await el(page, '#path', 'm-path')
await el(page, '#guide', 'm-guide')
await el(page, '.foot', 'm-foot')
await page.close()

page = await open(390, 844, 'light')
await el(page, '.hero', 'm-hero-light')
await page.close()

console.log(JSON.stringify({ geo, errors }, null, 2))
await browser.close()
