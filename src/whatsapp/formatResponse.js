function parsePrice(price) {
  return Number(price.replace(/[^0-9]/g, ''))
}

function extractQty(title) {
  const match = title.match(/\(([^)]+)\)\s*$/)
  return match ? match[1] : null
}

function blinkitFees(subtotal) {
  if (subtotal <= 99) return { delivery: 30, handling: 11, smallCart: 20, total: 61 }
  if (subtotal <= 240) return { delivery: 30, handling: 11, smallCart: 0, total: 41 }
  return { delivery: 0, handling: 11, smallCart: 0, total: 11 }
}

function zeptoFees(subtotal) {
  if (subtotal <= 99) return { delivery: 30, total: 30 }
  return { delivery: 0, total: 0 }
}

export function formatWhatsappResponse(items) {
  let output = ''
  let blinkitTotal = 0
  let zeptoTotal = 0
  let blinkitItems = 0
  let zeptoItems = 0

  for (const item of items) {
    output += `${item.product.name}`
    if (item.product.quantity) output += ` (${item.product.quantity})`
    output += '\n'

    if (item.blinkit) {
      const qty = extractQty(item.blinkit.title)
      output += `Blinkit: ${item.blinkit.price}`
      if (qty) output += ` (${qty})`
      output += '\n'
      blinkitTotal += parsePrice(item.blinkit.price)
      blinkitItems++
    } else {
      output += `Blinkit: Out of stock\n`
    }

    if (item.zepto) {
      const qty = extractQty(item.zepto.title)
      output += `Zepto: ${item.zepto.price}`
      if (qty) output += ` (${qty})`
      output += '\n'
      zeptoTotal += parsePrice(item.zepto.price)
      zeptoItems++
    } else {
      output += `Zepto: Out of stock\n`
    }

    if (item.best) {
      output += `Best: ${item.best.platform}\n`
      output += `${item.best.url}\n`
    }

    output += '\n'
  }

  const bFees = blinkitFees(blinkitTotal)
  const zFees = zeptoFees(zeptoTotal)
  const blinkitFinal = blinkitTotal + bFees.total
  const zeptoFinal = zeptoTotal + zFees.total

  output += `---\n`

  let blinkitLabel = blinkitItems < items.length ? `Blinkit (${blinkitItems}/${items.length} items)` : 'Blinkit'
  let zeptoLabel = zeptoItems < items.length ? `Zepto (${zeptoItems}/${items.length} items)` : 'Zepto'

  if (blinkitItems > 0) {
    output += `${blinkitLabel}: ₹${blinkitTotal}`
    if (bFees.total > 0) {
      output += ` + ₹${bFees.total} fees`
    }
    output += ` = ₹${blinkitFinal}\n`
  }

  if (zeptoItems > 0) {
    output += `${zeptoLabel}: ₹${zeptoTotal}`
    if (zFees.total > 0) {
      output += ` + ₹${zFees.total} fees`
    }
    output += ` = ₹${zeptoFinal}\n`
  }

  if (blinkitItems > 0 && zeptoItems > 0) {
    if (blinkitFinal < zeptoFinal) {
      output += `Blinkit is cheaper by ₹${zeptoFinal - blinkitFinal}\n`
    } else if (zeptoFinal < blinkitFinal) {
      output += `Zepto is cheaper by ₹${blinkitFinal - zeptoFinal}\n`
    } else {
      output += `Same total on both\n`
    }
  }

  return output
}
