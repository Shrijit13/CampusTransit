// Check the public demo only. No accounts or device permissions required.
const urls = [
  'https://shrijit13.github.io/CampusTransit/',
  'https://rawcdn.githack.com/Shrijit13/CampusTransit/8c36b5f8a095dd64d5e3c6a31ecca96876818ed6/public/index.html',
  'https://raw.githack.com/Shrijit13/CampusTransit/main/public/index.html'
]
const results = await Promise.all(urls.map(async url => {
  try {
    const response = await fetch(url, {signal: AbortSignal.timeout(18000)})
    const html = await response.text()
    console.log(url, response.status, html.match(/<title>(.{1,100}?)<\/title>/i)?.[1])
    if (!response.ok || !html.includes('CampusTransit') || !html.includes('id="map"')) return false
    for (const file of ['style.css','app.js','logic.js','map.js','bus.svg']) {
      const asset = await fetch(new URL(file, url), {signal: AbortSignal.timeout(18000)})
      if (!asset.ok || !(await asset.text()).length || asset.headers.get('content-type')?.includes('text/html')) {
        console.log('Missing asset', url, file, asset.status)
        return false
      }
    }
    console.log('Verified demo HTML and public assets at', url)
    return true
  } catch (err) {
    console.log('Could not verify', url, err.message)
    return false
  }
}))
if (!results.some(Boolean)) process.exitCode = 1
