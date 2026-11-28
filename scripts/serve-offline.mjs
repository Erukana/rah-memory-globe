import { createReadStream } from 'node:fs'
import { realpath, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { dirname, extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.vtt': 'text/vtt; charset=utf-8',
  '.woff2': 'font/woff2',
}

function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header)
  if (!size || !match || (!match[1] && !match[2])) return
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1
  if (start <= end) return { start, end }
}

export async function createOfflineServer(directory) {
  const root = await realpath(directory)
  await stat(resolve(root, 'index.html'))

  return createServer(async (request, response) => {
    response.setHeader('X-Content-Type-Options', 'nosniff')
    response.setHeader('Content-Security-Policy', "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-ancestors 'none'; object-src 'none'; base-uri 'none'")
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end()
      return
    }
    try {
      const url = new URL(request.url, 'http://127.0.0.1')
      const path = decodeURIComponent(url.pathname)
      const file = await realpath(resolve(root, '.' + (path === '/' ? '/index.html' : path)))
      if (!file.startsWith(root + sep)) throw new Error('Outside document root')
      const info = await stat(file)
      if (!info.isFile()) throw new Error('Not a file')
      const range = request.headers.range ? byteRange(request.headers.range, info.size) : undefined
      if (request.headers.range && !range) {
        response.writeHead(416, { 'Content-Range': `bytes */${info.size}` }).end()
        return
      }
      const headers = {
        'Content-Type': mime[extname(file).toLowerCase()] ?? 'application/octet-stream',
        'Content-Length': range ? range.end - range.start + 1 : info.size,
        'Accept-Ranges': 'bytes',
      }
      if (range) headers['Content-Range'] = `bytes ${range.start}-${range.end}/${info.size}`
      response.writeHead(range ? 206 : 200, headers)
      if (request.method === 'HEAD') response.end()
      else createReadStream(file, range).on('error', () => response.destroy()).pipe(response)
    } catch {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('File not found')
    }
  })
}

const script = fileURLToPath(import.meta.url)
if (process.argv[1] && resolve(process.argv[1]) === script) {
  const directory = process.argv[2] ?? resolve(dirname(script), 'dist-offline')
  try {
    const server = await createOfflineServer(directory)
    server.on('error', (error) => {
      console.error(`Could not start the keepsake: ${error.message}`)
      process.exitCode = 1
    })
    server.listen(Number(process.env.RAH_OFFLINE_PORT ?? 4173), '127.0.0.1', () => {
      console.log(`Open http://127.0.0.1:${server.address().port}/ in your browser. Press Ctrl+C here to stop.`)
    })
  } catch (error) {
    console.error(`Could not open the keepsake folder: ${error.message}`)
    process.exitCode = 1
  }
}
