import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'
import sharp from 'sharp'

test('the Pages build uses compressed photos and leaves out USB-only and unused files', async () => {
  const files = (await readdir('dist', { recursive: true })).map((file) => file.replaceAll('\\', '/'))
  const html = await readFile('dist/index.html', 'utf8')
  assert.match(html, /\/rah-memory-globe\/assets\//)
  assert.ok(!files.some((file) => file === 'usb-only' || file.startsWith('usb-only/')))
  const data = JSON.parse(await readFile('src/data/memories.json', 'utf8'))
  const mainScript = html.match(/src="\/rah-memory-globe\/(assets\/[^"]+\.js)"/)?.[1]
  assert.ok(mainScript)
  const bundle = await readFile(`dist/${mainScript}`, 'utf8')
  for (const { localImage } of data) {
    if (localImage) assert.ok(!bundle.includes(localImage), localImage)
  }
  const photos = files.filter((file) => file.startsWith('web-photos/') && file.endsWith('.webp'))
  const rasterSources = data.filter(({ image }) => /\.(avif|jpe?g|png|webp)$/i.test(image))
  assert.deepEqual(new Set(photos), new Set(rasterSources.map(({ image }) => `web-photos/${image}.webp`)))
  for (const { image } of data.filter(({ image }) => image.endsWith('.svg'))) {
    assert.ok(files.includes(image), image)
  }
  for (const file of photos) {
    const { format, width, height, exif, xmp, iptc } = await sharp(`dist/${file}`).metadata()
    assert.equal(format, 'webp')
    assert.ok(Math.max(width, height) <= 1200, file)
    assert.ok(!exif && !xmp && !iptc, file)
  }

  const expectedVideos = new Set(data
    .filter(({ tribute, video, videoDurationSeconds }) => tribute && video &&
      !video.startsWith('usb-only/') && typeof videoDurationSeconds === 'number' &&
      videoDurationSeconds > 0 && videoDurationSeconds <= 30)
    .map(({ video }) => video))
  for (const { video } of data) {
    if (video) assert.equal(files.includes(video), expectedVideos.has(video), video)
  }
})
