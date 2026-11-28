import { writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.RAH_PLAYWRIGHT_MODULE ?? 'playwright')
const sampleRate = 24000
const sampleCount = sampleRate * 2
const wave = Buffer.alloc(44 + sampleCount * 2)
wave.write('RIFF')
wave.writeUInt32LE(wave.length - 8, 4)
wave.write('WAVEfmt ', 8)
wave.writeUInt32LE(16, 16)
wave.writeUInt16LE(1, 20)
wave.writeUInt16LE(1, 22)
wave.writeUInt32LE(sampleRate, 24)
wave.writeUInt32LE(sampleRate * 2, 28)
wave.writeUInt16LE(2, 32)
wave.writeUInt16LE(16, 34)
wave.write('data', 36)
wave.writeUInt32LE(sampleCount * 2, 40)

for (let index = 0; index < sampleCount; index++) {
  const time = index / sampleRate
  const tone = [523.25, 659.25, 783.99]
    .map((frequency, note) => {
      const elapsed = time - note * 0.34
      if (elapsed < 0) return 0
      return Math.sin(elapsed * 2 * Math.PI * frequency) * Math.min(1, elapsed * 80) * Math.exp(-elapsed * 10)
    })
    .reduce((sum, value) => sum + value, 0)
  wave.writeInt16LE(Math.round(tone * 4500), 44 + index * 2)
}
await writeFile('public/audio/sample-chime.wav', wave)

const browser = await chromium.launch({
  channel: process.env.RAH_CHROMIUM_CHANNEL || 'chrome',
  headless: true,
})
try {
  const page = await browser.newPage()
  const video = await page.evaluate(async () => {
    const canvas = document.createElement('canvas')
    canvas.width = 640
    canvas.height = 360
    const context = canvas.getContext('2d')
    document.body.append(canvas)
    const stream = canvas.captureStream(24)
    const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8' })
    const data = new Promise((resolve, reject) => {
      const chunks = []
      recorder.ondataavailable = (event) => chunks.push(event.data)
      recorder.onerror = reject
      recorder.onstop = async () => resolve(Array.from(new Uint8Array(await new Blob(chunks).arrayBuffer())))
    })
    recorder.start()
    const start = performance.now()
    await new Promise((resolve) => {
      function draw() {
        const elapsed = performance.now() - start
        context.fillStyle = '#080d1a'
        context.fillRect(0, 0, 640, 360)
        context.fillStyle = '#ffcc00'
        context.globalAlpha = 0.82 + Math.sin(elapsed / 500) * 0.16
        context.font = '72px Georgia'
        context.textAlign = 'center'
        context.fillText('✦', 320, 173)
        context.globalAlpha = 1
        context.fillStyle = '#f5f0e6'
        context.font = '28px Georgia'
        context.fillText('Sample memory video', 320, 226)
        if (elapsed < 3900) requestAnimationFrame(draw)
        else resolve()
      }
      draw()
    })
    recorder.stop()
    return data
  })
  if (video.length < 100) throw new Error('The sample video did not record.')
  await writeFile('public/videos/sample-memory.webm', Buffer.from(video))
} finally {
  await browser.close()
}
