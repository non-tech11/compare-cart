export function compareResults(results) {
  return results.map(item => {
    const blinkitOk = item.blinkit && item.blinkit.title
    const zeptoOk = item.zepto && item.zepto.title

    const blinkitPrice = blinkitOk
      ? Number(item.blinkit.price.replace(/[^0-9]/g, '')) : 999999
    const zeptoPrice = zeptoOk
      ? Number(item.zepto.price.replace(/[^0-9]/g, '')) : 999999

    let best = null
    if (blinkitOk && zeptoOk) {
      best = blinkitPrice < zeptoPrice ? item.blinkit : item.zepto
    } else {
      best = blinkitOk ? item.blinkit : (zeptoOk ? item.zepto : null)
    }

    return {
      product: item.product,
      blinkit: blinkitOk ? item.blinkit : null,
      zepto: zeptoOk ? item.zepto : null,
      best
    }
  })
}
