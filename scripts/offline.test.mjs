import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { createOfflineServer } from './serve-offline.mjs'

test('offline output serves its HTML, assets and byte ranges from loopback', async (context) => {
  const server = await createOfflineServer('dist-offline')
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  context.after(() => new Promise((done) => server.close(done)))
  const url = `http://127.0.0.1:${server.address().port}`
  const page = await fetch(url)
  assert.equal(page.status, 200)
  const html = await page.text()
  const entry = html.match(/src="(\.\/assets\/[^"]+)"/)?.[1]
  assert.ok(entry, 'offline script path should be relative')
  const asset = await fetch(new URL(entry, url))
  assert.match(asset.headers.get('content-type'), /^text\/javascript/)
  assert.ok((await asset.arrayBuffer()).byteLength > 0)
  const image = await fetch(url + '/placeholders/golden-memory.svg', {
    headers: { Range: 'bytes=0-3' },
  })
  assert.equal(image.status, 206)
  assert.equal(await image.text(), '<svg')
  const video = await fetch(url + '/videos/sample-memory.webm', { method: 'HEAD' })
  assert.equal(video.status, 200)
  assert.equal(video.headers.get('content-type'), 'video/webm')
  assert.equal((await fetch(url + '/missing.js')).status, 404)
  assert.equal((await fetch(url + '/%2e%2e%2fpackage.json')).status, 404)
  const hosted = await readFile('dist/index.html', 'utf8')
  assert.match(hosted, /\/rah-memory-globe\/assets\//)
})
