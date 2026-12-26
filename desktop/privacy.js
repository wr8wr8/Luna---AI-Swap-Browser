// Preserve signed URLs and the original escaping/order of all unrelated parameters.
function cleanLink(text) {
  let url
  try { url = new URL(text) } catch { return text }
  if (!['http:', 'https:'].includes(url.protocol)) return text
  const hash = text.indexOf('#')
  const base = hash < 0 ? text : text.slice(0, hash)
  const start = base.indexOf('?')
  if (start < 0) return text
  const fields = base.slice(start + 1).split('&')
  const keys = fields.map(field => new URLSearchParams(field).keys().next().value || '')
  if (keys.some(key => /^(signature|sig|x-amz-signature|x-goog-signature|oauth_signature)$/i.test(key))) return text
  const keep = fields.filter((_,i) => !/^(utm_\w+|fbclid|gclid|dclid|msclkid|yclid|mc_cid|mc_eid)$/i.test(keys[i]))
  if (fields.length === keep.length) return text
  return base.slice(0,start) + (keep.length ? '?' + keep.join('&') : '') + text.slice(base.length)
}

function requestPolicy(d, settings, external, tracker) {
  const {resourceType:type, url} = d
  if (settings.secure && /^(http|ws):/i.test(url)) return {cancel:true}
  if (settings.pings && type === 'ping') return {cancel:true}
  if (settings.fonts && type === 'font' && external) return {cancel:true}
  if (settings.tracking && external && tracker) return {cancel:true}
  if (settings.clean && type === 'mainFrame' && d.method === 'GET') {
    const redirectURL = cleanLink(url)
    if (redirectURL !== url) return {redirectURL}
  }
  return {cancel:false}
}

function crossOriginReferrer(d) {
  const key = Object.keys(d.requestHeaders).find(h => h.toLowerCase() === 'referer')
  if (!key) return false
  try { return new URL(d.requestHeaders[key]).origin !== new URL(d.url).origin }
  catch { return true }
}
module.exports = {cleanLink, requestPolicy, crossOriginReferrer}
