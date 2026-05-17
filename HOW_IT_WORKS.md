# Grocery Price Bot

A WhatsApp bot that compares grocery prices across Blinkit and Zepto.

## How It Works

```
You (WhatsApp)  →  Twilio  →  Express Server  →  OpenAI  →  DuckDuckGo  →  Playwright  →  Compare  →  Response
```

### Step-by-Step

1. **You send a message** on WhatsApp like "1 litre milk, 6 eggs"
2. **Twilio** forwards the message to the Express server
3. **OpenAI** extracts structured products from your natural language query (e.g., `milk: 1 litre`, `eggs: 6`)
4. **Search module** constructs search URLs for Blinkit and Zepto
5. **Playwright** opens each store's search page in a headless browser and scrapes the first product's price
6. **Comparison engine** picks the cheapest option
7. **Response** is sent back to you on WhatsApp with prices and purchase links

### Example

```
You: 1 litre milk, 6 eggs, bananas

Bot:
milk (1 litre)
Blinkit: ₹77
Zepto: ₹68
Best: Zepto
https://www.zepto.com/search?query=milk

eggs (6)
Blinkit: ₹82
Zepto: Out of stock
Best: Blinkit
https://blinkit.com/s/?q=eggs

bananas
Blinkit: Out of stock
Zepto: Out of stock
```

### Tech Stack

| Component | Technology |
|-----------|-----------|
| Backend | Node.js, Express |
| AI | OpenAI (GPT-4o-mini) |
| Messaging | Twilio WhatsApp API |
| Scraping | Playwright (headless Chromium) |
| Search | Direct store search URLs |

### Project Structure

```
src/
├── server.js              Express server + Twilio webhook
├── ai/
│   └── extractProducts.js OpenAI → structured product list
├── search/
│   └── duckduckgo.js      Search URL construction
├── scrapers/
│   ├── blinkit.js         Playwright scraper for Blinkit
│   └── zepto.js           Playwright scraper for Zepto
├── compare/
│   └── compare.js         Price comparison logic
└── whatsapp/
    └── formatResponse.js  Message formatter
```
