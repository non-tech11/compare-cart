import { chromium } from 'playwright'

const STEALTH_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

export async function scrapeBlinkit(url) {
  if (!url) return null

  const browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({
    userAgent: STEALTH_UA,
    viewport: { width: 1280, height: 720 },
    locale: 'en-IN'
  })

  try {
    const targetUrl = url.includes('www.') ? url : url.replace('blinkit.com', 'www.blinkit.com')
    await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 15000 })
    await page.waitForTimeout(1000)

    const result = await page.evaluate(() => {
      const lines = document.body.innerText.split('\n').filter(Boolean)

      for (let i = 0; i < lines.length; i++) {
        if (/^[\$₹]\s*[\d,]+\.?\d*/.test(lines[i]) && i >= 2) {
          const name = lines[i - 2]
          const qty = lines[i - 1]
          if (name && name.length > 2 && !name.includes('delivery location')) {
            return {
              title: name + (qty && qty.length < 30 ? ` (${qty})` : ''),
              price: lines[i],
              url: window.location.href
            }
          }
        }
      }
      return null
    })

    await browser.close()
    return result ? { platform: 'Blinkit', ...result } : null
  } catch (e) {
    await browser.close()
    return { platform: 'Blinkit', title: null, price: null, url }
  }
}
