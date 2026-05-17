import express from 'express'
import dotenv from 'dotenv'
import { extractProducts } from './ai/extractProducts.js'
import { searchProductLinks } from './search/duckduckgo.js'
import { scrapeBlinkit } from './scrapers/blinkit.js'
import { scrapeZepto } from './scrapers/zepto.js'
import { compareResults } from './compare/compare.js'
import { formatWhatsappResponse } from './whatsapp/formatResponse.js'

dotenv.config()

const app = express()
app.use(express.urlencoded({ extended: true }))
app.use(express.json())

function escapeXml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

app.get('/whatsapp', (_req, res) => {
  res.set('Content-Type', 'text/xml')
  res.send(`<?xml version="1.0" encoding="UTF-8"?><Response></Response>`)
})

app.post('/whatsapp', async (req, res) => {
  try {
    const message = req.body.Body
    console.log('Received:', message)
    const products = await extractProducts(message)
    console.log('Extracted products:', JSON.stringify(products))

    const tasks = products.map(async (product) => {
      console.log('Searching for:', product.name)
      const links = await searchProductLinks(product)
      const query = `${product.name} ${product.quantity || ''}`.trim()
      const [blinkitData, zeptoData] = await Promise.all([
        scrapeBlinkit(links.blinkit),
        scrapeZepto(product.name)
      ])
      console.log('Blinkit result:', JSON.stringify(blinkitData))
      console.log('Zepto result:', JSON.stringify(zeptoData))
      return { product, blinkit: blinkitData, zepto: zeptoData }
    })
    const allResults = await Promise.all(tasks)

    const compared = compareResults(allResults)
    const response = formatWhatsappResponse(compared)

    res.set('Content-Type', 'text/xml')
    res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Message>${escapeXml(response)}</Message></Response>`)
  } catch (err) {
    console.error(err)
    res.set('Content-Type', 'text/xml')
    res.send(`<?xml version="1.0" encoding="UTF-8"?><Response><Message>Something went wrong.</Message></Response>`)
  }
})

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`)
})
