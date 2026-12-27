import puppeteer from 'puppeteer-core'

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: 'new',
})
const page = await browser.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('dialog', (d) => d.accept())
await page.setViewport({ width: 1440, height: 900 })
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' })

const out = {}

// 1) 勾选并刷新持久化
await page.click('.step__box')
out.afterToggleNav = await page.$eval('.bar__count', (el) => el.textContent.trim())
out.traceGold = await page.$$eval('.trace__ticks i.is-done', (n) => n.length)
await page.reload({ waitUntil: 'networkidle0' })
out.persistAfterReload = await page.$eval('.bar__count', (el) => el.textContent.trim())

// 2) 改标题
await page.click('.hero__title .editable')
await page.type('.hero__title textarea', '，这是改过的')
await page.keyboard.press('Escape')
out.titleAfterEsc = await page.$eval('.hero__title', (el) => el.textContent.trim())

// 3) 加一步、加一阶
const stepsBefore = await page.$$eval('#path .step', (n) => n.length)
await page.click('#path .phase .ghostBtn')
const stepsAfter = await page.$$eval('#path .step', (n) => n.length)
await page.click('.addPhase')
const phasesAfter = await page.$$eval('#path .phase', (n) => n.length)
out.steps = { stepsBefore, stepsAfter, phasesAfter }

// 4) 主题切换
await page.click('.bar__icon')
out.theme = await page.$eval('html', (el) => el.dataset.theme)
await page.click('.bar__icon')
out.themeBack = await page.$eval('html', (el) => el.dataset.theme)

// 5) 删除一条规矩
const rulesBefore = await page.$$eval('.pact__list li', (n) => n.length)
await page.evaluate(() => document.querySelector('.pact__del').click())
const rulesAfter = await page.$$eval('.pact__list li', (n) => n.length)
out.rules = { rulesBefore, rulesAfter }

// 6) 恢复初始
await page.evaluate(() => {
  [...document.querySelectorAll('.foot__col button')].find((b) => b.textContent.includes('回到最初'))?.click()
})
await new Promise((r) => setTimeout(r, 300))
out.afterReset = await page.$eval('.bar__count', (el) => el.textContent.trim())

out.errors = errors
console.log(JSON.stringify(out, null, 2))
await browser.close()
