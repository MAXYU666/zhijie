import puppeteer from 'puppeteer-core'

const browser = await puppeteer.launch({
  executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  headless: 'new',
  args: ['--hide-scrollbars', '--font-render-hinting=none'],
})

async function shot(width, height, file) {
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
  await page.screenshot({ path: file })
  await page.close()
}

await shot(1440, 940, 'docs/preview.png')
await shot(390, 844, 'docs/preview-mobile.png')
console.log('ok')
await browser.close()
