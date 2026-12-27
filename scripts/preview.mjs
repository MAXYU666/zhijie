import puppeteer from 'puppeteer-core'

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: 'new',
  args: ['--hide-scrollbars', '--font-render-hinting=none'],
})

async function open(width, height) {
  const page = await browser.newPage()
  await page.evaluateOnNewDocument(() => {
    try {
      localStorage.clear()
    } catch {
      /* ignore */
    }
  })
  await page.setViewport({ width, height, deviceScaleFactor: 2 })
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' })
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise((r) => setTimeout(r, 400))
  })
  return page
}

// README 用的首屏图
let page = await open(1440, 940)
await page.screenshot({ path: 'docs/preview.png' })
await page.close()

page = await open(390, 844)
await page.screenshot({ path: 'docs/preview-mobile.png' })
await page.close()

// 路线分区的主视觉（先滚到位置，等入场动画放行再截）
page = await open(1440, 1000)
await page.evaluate(async () => {
  const el = document.querySelector('#path')
  window.scrollTo({ top: el.offsetTop - 24, behavior: 'instant' })
  await new Promise((r) => setTimeout(r, 1400))
})
await page.screenshot({ path: 'docs/preview-path.png' })
await page.close()

console.log('ok')
await browser.close()
