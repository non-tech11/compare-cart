import dotenv from 'dotenv'
dotenv.config()

import { extractProducts } from './src/ai/extractProducts.js'
import { searchProductLinks } from './src/search/duckduckgo.js'
import { scrapeBlinkit } from './src/scrapers/blinkit.js'
import { scrapeZepto } from './src/scrapers/zepto.js'
import { compareResults } from './src/compare/compare.js'
import { formatWhatsappResponse } from './src/whatsapp/formatResponse.js'

const query = process.argv.slice(2).join(' ') || '2 litres toned milk and a dozen eggs'

async function main() {
  console.log('Query:', query)
  const products = await extractProducts(query)
  console.log('Products:', JSON.stringify(products, null, 2))

  const allResults = []
  for (const product of products) {
    const links = await searchProductLinks(product)
    console.log('Links:', links)
    const blinkitData = await scrapeBlinkit(links.blinkit)
    const zeptoData = await scrapeZepto(links.zepto)
    allResults.push({ product, blinkit: blinkitData, zepto: zeptoData })
  }

  const compared = compareResults(allResults)
  console.log(formatWhatsappResponse(compared))
}

main().catch(console.error)
