import { readFile, writeFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { availableLocalPhoto } from './local-photos.ts'

const buildDir = resolve('dist-keepsake')
const publicDir = resolve('public')
const types = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.avif': 'image/avif', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
  '.vtt': 'text/vtt;charset=utf-8',
}

const records = JSON.parse(await readFile('src/data/memories.json', 'utf8'))
const assets = new Set(records.flatMap(({ image, localImage, tribute, audio, video, captions }) => {
  const photo = availableLocalPhoto(publicDir, localImage) ?? image
  return (tribute ? [photo, audio, video, captions] : [photo]).filter(Boolean)
}))
const embedded = {}
for (const name of assets) {
  const file = resolve(publicDir, name)
  if (!file.startsWith(publicDir + sep)) throw new Error(`Asset must be inside public: ${name}`)
  const type = types[extname(file).toLowerCase()]
  if (!type) throw new Error(`Unsupported media type: ${name}. Use the loopback build or convert the media.`)
  embedded[name] = `data:${type};base64,${await readFile(file, 'base64')}`
}

const html = await readFile(resolve(buildDir, 'index.html'), 'utf8')
const script = /<script type="module"[^>]* src="\.\/(assets\/[^"]+)"[^>]*><\/script>/
const stylesheet = /<link rel="stylesheet"[^>]* href="\.\/(assets\/[^"]+)"[^>]*>/
const scriptPath = html.match(script)?.[1]
const stylePath = html.match(stylesheet)?.[1]
if (!scriptPath || !stylePath || html.includes('rel="modulepreload"')) {
  throw new Error('Expected one bundled script and stylesheet for the file edition')
}

const appJs = (await readFile(resolve(buildDir, scriptPath), 'utf8')).replace(/<\/script/gi, '<\\/script')
const appCss = await readFile(resolve(buildDir, stylePath), 'utf8')
const csp = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; connect-src data: blob:"
const appData = JSON.stringify(embedded).replaceAll('<', '\\u003c')
const output = html
  .replace(script, () => `<meta http-equiv="Content-Security-Policy" content="${csp}">\n    <script>window.__RAH_OFFLINE_ASSETS__=${appData}</script>\n    <script type="module">${appJs}</script>`)
  .replace(stylesheet, () => `<style>${appCss}</style>`)
const destination = resolve(buildDir, 'A World of Memories.html')
await writeFile(destination, output)
console.log(`Created ${destination} (${(Buffer.byteLength(output) / 1024 / 1024).toFixed(2)} MiB)`)
