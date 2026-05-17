export async function searchProductLinks(product) {
  const query = `${product.name} ${product.quantity || ''}`.trim()
  const encoded = encodeURIComponent(query)

  return {
    blinkit: `https://www.blinkit.com/s/?q=${encoded}`,
    zepto: `https://www.zepto.com/search?q=${encoded}`,
    swiggy: `https://www.swiggy.com/instamart/search?query=${encoded}`
  }
}
