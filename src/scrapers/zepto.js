import { chromium } from 'playwright'

const STEALTH_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

export async function scrapeZepto(productName) {
  if (!productName) return null

  const browser = await chromium.launch({ headless: true })
  const ctx = await browser.newContext({
    userAgent: STEALTH_UA,
    viewport: { width: 1280, height: 720 },
    locale: 'en-IN',
    geolocation: { latitude: 12.97, longitude: 77.59 },
    permissions: ['geolocation']
  })
  const page = await ctx.newPage()

  try {
    await page.goto('https://www.zepto.com/', { waitUntil: 'domcontentloaded', timeout: 15000 })
    await page.waitForTimeout(1000)

    await page.goto('https://www.zepto.com/search?query=' + encodeURIComponent(productName), { waitUntil: 'domcontentloaded', timeout: 15000 })
    await page.waitForTimeout(3000)

    const result = await page.evaluate(() => {
      const lines = document.body.innerText.split('\n').filter(Boolean)

      for (let i = 0; i < lines.length; i++) {
        if (/^[\$₹]\s*[\d,]+\.?\d*/.test(lines[i])) {
          const price = lines[i]
          const name = lines[i + 4]
          const qty = lines[i + 5]
          if (name && name.length > 4 && !name.includes('results for') && !name.match(/^₹/) && !name.match(/^[\d.]+$/) && !name.match(/^\(\d/) && name !== 'ADD' && name !== 'Bestseller') {
            return {
              title: name + (qty && qty.length < 40 ? ` (${qty})` : ''),
              price,
              url: window.location.href
            }
          }
        }
      }
      return null
    })

    await browser.close()
    return result ? { platform: 'Zepto', ...result } : null
  } catch (e) {
    await browser.close()
    return null
  }
}
