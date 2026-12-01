import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { createOfflineServer } from './serve-offline.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require(process.env.RAH_PLAYWRIGHT_MODULE ?? 'playwright')
const firstEvent = "RAH Kickoff Weekend: Dec' Your Dorm"

async function serve(directory, prefix = '') {
  const server = await createOfflineServer(directory)
  if (prefix) {
    // Mirror the project subdirectory GitHub Pages serves.
    server.prependListener('request', (request) => {
      request.url = request.url.slice(prefix.length) || '/'
    })
  }
  await new Promise((resolve, reject) => server
    .once('error', reject)
    .listen(0, '127.0.0.1', resolve))
  return {
    url: `http://127.0.0.1:${server.address().port}${prefix}/`,
    close: () => new Promise((resolve) => server.close(resolve)),
  }
}

const browser = await chromium.launch({
  channel: process.env.RAH_CHROMIUM_CHANNEL || 'chrome',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const servers = []
try {
  const pages = await serve('dist', '/rah-memory-globe')
  servers.push(pages)
  const offline = await serve('dist-offline')
  servers.push(offline)
  const browserErrors = []
  const externalRequests = []

  async function makePage(url, settings) {
    const page = await browser.newPage(settings)
    page.on('pageerror', (error) => browserErrors.push(error.message))
    page.on('response', (response) => {
      if (response.status() >= 400) browserErrors.push(`${response.status()} ${response.url()}`)
    })
    const origin = new URL(url).origin
    await page.route('**/*', (route) => {
      if (new URL(route.request().url()).origin === origin) return route.continue()
      externalRequests.push(route.request().url())
      return route.abort()
    })
    await page.goto(url)
    return page
  }

  const desktop = await makePage(pages.url, { viewport: { width: 1350, height: 900 } })
  const welcome = desktop.getByRole('dialog', { name: 'Welcome' })
  await welcome.waitFor()
  assert.equal(await welcome.getByRole('button').count(), 1)
  await welcome.getByRole('button', { name: 'Explore Your World' }).click()
  const canvas = desktop.locator('.globe-stage canvas')
  await canvas.waitFor({ state: 'visible' })
  await desktop.locator('.globe-hint').waitFor()
  await desktop.getByRole('button', { name: 'Pause motion' }).click()
  assert.equal(await desktop.getByRole('button', { name: 'Gallery', exact: true }).count(), 0)
  assert.equal(await desktop.getByRole('heading', { name: 'Memory gallery', exact: true }).count(), 0)
  assert.equal(await desktop.getByRole('combobox', { name: 'Chapter' }).count(), 0)
  const bounds = await canvas.boundingBox()
  const center = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }

  const clickedEvent = desktop.locator('dialog.memory-panel[open]')
  for (const [dx, dy] of [[0,0], [30,25], [-30,25], [25,-30], [-25,-30], [80,0], [-80,0], [0,70], [0,-70]]) {
    await desktop.mouse.move(center.x + dx, center.y + dy)
    if (await desktop.locator('.globe-stage').evaluate((el) => el.classList.contains('has-hover'))) {
      await desktop.mouse.click(center.x + dx, center.y + dy)
      if (await clickedEvent.isVisible()) break
      if (await desktop.getByRole('dialog', { name: 'Final tribute' }).isVisible()) {
        await desktop.keyboard.press('Escape')
        await desktop.getByRole('dialog', { name: 'Final tribute' }).waitFor({ state: 'hidden' })
      }
    }
  }
  assert.ok(await clickedEvent.isVisible(), 'pointer should open a photo placeholder tile')
  await desktop.keyboard.press('Escape')
  await desktop.getByRole('dialog').waitFor({ state: 'hidden' })

  await desktop.mouse.move(center.x, center.y)
  await desktop.mouse.down()
  await desktop.mouse.move(center.x + 110, center.y - 45, { steps: 10 })
  await desktop.mouse.up()
  await desktop.mouse.wheel(0, -140)
  const semester = desktop.getByRole('combobox', { name: 'Semester' })
  await semester.selectOption('Fall 2024')
  await desktop.getByText('Events for this semester will appear here.').waitFor()
  await canvas.waitFor({ state: 'hidden' })
  await semester.selectOption('Fall 2023')
  await desktop.getByText('36 events', { exact: true }).waitFor()
  await canvas.waitFor()
  await semester.focus()
  await desktop.keyboard.press('Tab')
  const keyboardMemory = desktop.getByRole('button', { name: 'Open first memory' })
  assert.ok(await keyboardMemory.evaluate((element) => element === document.activeElement))
  await desktop.keyboard.press('Enter')
  const eventPanel = desktop.getByRole('dialog', { name: firstEvent })
  await eventPanel.waitFor()
  assert.equal(await eventPanel.locator('time').getAttribute('datetime'), '2023-09-07')
  assert.equal(await eventPanel.locator('time').textContent(), 'September 7, 2023')
  assert.equal(await eventPanel.locator('img').count(), 1)
  assert.match(await eventPanel.locator('.memory-photo').getAttribute('src'), /\/placeholders\/photo-pending\.svg$/)
  await desktop.keyboard.press('Escape')
  await desktop.getByRole('dialog').waitFor({ state: 'hidden' })
  assert.ok(await keyboardMemory.evaluate((element) => element === document.activeElement))
  await desktop.getByRole('button', { name: 'Take a Journey' }).click()
  await desktop.getByRole('dialog', { name: firstEvent }).waitFor()
  await desktop.getByRole('button', { name: 'Pause tour' }).click()
  await desktop.getByRole('button', { name: 'Skip to next memory' }).click()
  await desktop.getByRole('dialog', { name: 'RAH Kickoff Weekend: Ice Cream Social' }).waitFor()
  await desktop.getByRole('button', { name: 'Exit tour' }).click()
  await desktop.getByRole('dialog').waitFor({ state: 'hidden' })
  if (process.env.RAH_SCREENSHOT) {
    await desktop.locator('main').evaluate((main) => main.scrollIntoView({ behavior: 'instant' }))
    await desktop.screenshot({ path: process.env.RAH_SCREENSHOT })
  }

  const mobile = await makePage(offline.url, {
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  })
  await mobile.getByRole('button', { name: 'Explore Your World' }).tap()
  await mobile.getByRole('dialog', { name: 'Welcome' }).waitFor({ state: 'hidden' })
  const mobileCanvas = mobile.locator('.globe-stage canvas')
  await mobileCanvas.waitFor()
  await mobile.getByText('Gathering the memories…').waitFor({ state: 'hidden' })
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
  if (process.env.RAH_MOBILE_SCREENSHOT) await mobile.screenshot({ path: process.env.RAH_MOBILE_SCREENSHOT })
  const globe = await mobileCanvas.boundingBox()
  const pinchCenter = { x: globe.x + globe.width / 2, y: globe.y + globe.height / 2 }
  const beforePinch = await mobileCanvas.screenshot()
  const cdp = await mobile.context().newCDPSession(mobile)
  function fingers(distance) {
    return [-1, 1].map((side, index) => ({ id: index, x: pinchCenter.x + side * distance, y: pinchCenter.y }))
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: fingers(20) })
  for (const distance of [32, 46, 62, 78]) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: fingers(distance) })
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  assert.notDeepEqual(await mobileCanvas.screenshot(), beforePinch, 'touch pinch should change the rendered globe')
  assert.equal(await mobile.getByRole('button', { name: 'Gallery', exact: true }).count(), 0)
  await mobile.getByRole('button', { name: 'Open first memory' }).press('Enter')
  await mobile.getByRole('dialog', { name: firstEvent }).waitFor()
  await mobile.getByRole('button', { name: 'Previous', exact: true }).tap()
  await mobile.getByRole('heading', { name: /With Gratitude,.*Your RAH Family/ }).waitFor()
  await mobile.getByRole('button', { name: 'Close tribute' }).tap()
  await mobile.waitForFunction(() => !document.querySelector('dialog[open]'))

  if (process.env.RAH_TEST_KEEPESAKE !== '0') {
    const fileUrl = pathToFileURL(resolve('dist-keepsake/A World of Memories.html')).href
    const file = await makePage(fileUrl, { reducedMotion: 'reduce' })
    await file.getByRole('button', { name: 'Explore Your World' }).click()
    await file.getByRole('dialog', { name: 'Welcome' }).waitFor({ state: 'hidden' })
    await file.locator('.globe-stage canvas').waitFor()
    await file.getByText('Gathering the memories…').waitFor({ state: 'hidden' })
    assert.equal(await file.getByRole('button', { name: 'Gallery', exact: true }).count(), 0)
    await file.getByRole('button', { name: 'Open first memory' }).press('Enter')
    const panel = file.getByRole('dialog', { name: firstEvent })
    await panel.waitFor()
    assert.equal(await panel.locator('time').getAttribute('datetime'), '2023-09-07')
    assert.equal(await panel.locator('time').textContent(), 'September 7, 2023')
    const image = panel.locator('img')
    assert.ok(await image.evaluate((element) => element.complete && element.naturalWidth > 0 && element.src.startsWith('data:')))
  }
  assert.deepEqual(browserErrors, [])
  assert.deepEqual(externalRequests, [])
  console.log('Passed the 3D globe, semester filtering, one-photo event panels, keyboard navigation, tour, mobile pinch, tribute, and offline file launch.')
} finally {
  await browser.close()
  await Promise.all(servers.map((server) => server.close()))
}
