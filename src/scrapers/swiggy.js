export async function scrapeSwiggy(url) {
  if (!url) return null
  return { platform: 'Swiggy Instamart', title: null, price: null, url }
}
