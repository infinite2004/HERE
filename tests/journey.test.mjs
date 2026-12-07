import assert from 'node:assert/strict'
import { createReadStream } from 'node:fs'
import { readFile, readdir } from 'node:fs/promises'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { extname } from 'node:path'
import { URL } from 'node:url'
import { after, before, describe, it } from 'node:test'
import { chromium, webkit } from 'playwright'

const base = '/HERE/'
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff': 'font/woff', '.woff2': 'font/woff2' }
const assets = new Set(await readdir('dist/assets'))
const server = createServer((request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname
  if (!path.startsWith(base)) {
    response.writeHead(404).end()
    return
  }
  const suffix = path.slice(base.length)
  const assetName = suffix.slice('assets/'.length)
  const found = suffix === '' || suffix.startsWith('assets/') && assets.has(assetName)
  const file = suffix === '' ? 'dist/index.html' : found ? `dist/assets/${assetName}` : 'dist/404.html'
  response.writeHead(found ? 200 : 404, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' })
  createReadStream(file).pipe(response)
})

let origin
before(async () => {
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  origin = `http://127.0.0.1:${server.address().port}${base}`
})
after(() => new Promise((resolve) => server.close(resolve)))

const button = (page, name) => page.getByRole('button', { name, exact: true })
const heading = (page, name) => page.getByRole('heading', { name, exact: true }).waitFor()
const openRoute = (page, path = '') => page.goto(new URL(path, origin).href)
const reviewAndJoin = async (page) => {
  await button(page, 'Review opportunity').click()
  await button(page, 'I’m in').click()
}
const checkLayout = async (page) => {
  const overflow = await page.locator('html, main, dialog[open], .world-scroll').evaluateAll((elements) =>
    elements.some((element) => element.scrollWidth > element.clientWidth + 1),
  )
  assert.equal(overflow, false)
}

for (const engine of [chromium, webkit]) {
  describe(engine.name(), () => {
    let browser
    before(async () => { browser = await engine.launch() })
    after(async () => { await browser?.close() })

    for (const width of [320, 390, 430]) {
      it(`completes the participant journey at ${width}px`, async () => {
        const page = await browser.newPage({ viewport: { width, height: 700 }, reducedMotion: width === 390 ? 'no-preference' : 'reduce' })
        page.setDefaultTimeout(10_000)
        try {
          const errors = []
          page.on('pageerror', (error) => errors.push(error.message))
          if (width === 320) {
            await page.addInitScript(() => globalThis.document.addEventListener('DOMContentLoaded', () => {
              globalThis.document.documentElement.style.fontSize = '150%'
            }))
          }
          await openRoute(page)
          await heading(page, 'HERE')
          const skip = page.getByRole('link', { name: 'Skip to content' })
          if (engine.name() === 'webkit') await skip.focus()
          else await page.keyboard.press('Tab')
          assert(await skip.evaluate((element) => element.matches(':focus')))
          await page.keyboard.press('Enter')
          assert(await page.locator('main').evaluate((element) => element.matches(':focus')))
          await button(page, "I'm open").focus()
          await page.keyboard.press('Enter')
          await page.getByRole('radio', { name: /^Make/ }).focus()
          await page.keyboard.press('Space')
          await checkLayout(page)
          await button(page, 'Continue').click()
          await button(page, 'Continue').click()
          await page.getByRole('radio', { name: /^Friends and friends/ }).check()
          await button(page, 'Go live').click()
          await button(page, 'Review opportunity').click()
          await button(page, 'Show relationship list').click()
          await page.getByText(/Jonah · Friend of a friend/).waitFor()
          await checkLayout(page)
          await button(page, 'I’m in').click()
          await heading(page, 'The plan can happen')
          await button(page, 'Open one optional spot').click()
          await button(page, 'Create invite link').click()
          await page.getByRole('link', { name: 'Preview as Eli' }).click()
          await button(page, 'Take the spot as Eli').click()
          await heading(page, 'The spot was claimed')
          await openRoute(page, 'research')
          await button(page, '+15 min').click()
          await page.getByRole('link', { name: /Hardware.*locked/ }).click()
          await heading(page, 'It’s happening')
          assert.equal((await page.reload()).status(), 404)
          await heading(page, 'It’s happening')
          await button(page, 'I’m heading out').click()
          await button(page, 'Running late').click()
          await page.getByLabel('Estimated delay').selectOption('10')
          await button(page, 'Save estimate').click()
          await page.reload()
          await page.getByText('Running late · 10 min').waitFor()
          await button(page, 'I’m here').click()
          await openRoute(page, 'research')
          await button(page, '+120 min').click()
          await page.getByRole('link', { name: /Hardware.*completed/ }).click()
          await button(page, 'Leave private feedback').click()
          await page.getByRole('group', { name: 'Did you attend?' }).getByRole('radio', { name: 'Yes' }).check()
          await page.getByRole('checkbox', { name: 'Jonah' }).check()
          await button(page, 'Done').click()
          await button(page, 'Request connection with Jonah').click()
          await page.getByRole('link', { name: 'Orbit', exact: true }).click()
          assert.equal(await page.getByRole('link', { name: /Jonah.*shared moment/ }).count(), 0)
          await button(page, 'Withdraw request for Jonah').click()
          assert.equal(await page.getByRole('region', { name: 'Pending connection requests' }).count(), 0)
          await page.getByRole('link', { name: 'Plans', exact: true }).click()
          await page.getByRole('link', { name: /Hardware.*Complete/ }).click()
          await button(page, 'Request connection with Jonah').click()
          await openRoute(page, 'research')
          await button(page, '+1 min').click()
          assert.equal((await openRoute(page, 'orbit/jonah')).status(), 404)
          await heading(page, 'Jonah × You')
          await page.getByRole('list', { name: 'Recent shared gatherings' }).getByText(/Hardware/).waitFor()
          await checkLayout(page)
          assert.deepEqual(errors, [])
        } finally {
          await page.close()
        }
      })
    }

    it('closes a cancelled invitation and hides the meeting details', async () => {
      const page = await browser.newPage()
      try {
        await openRoute(page, 'research')
        await button(page, 'Trigger test opportunity').click()
        await page.getByRole('link', { name: 'Open participant World' }).click()
        await reviewAndJoin(page)
        await button(page, 'Open one optional spot').click()
        await button(page, 'Create invite link').click()
        const inviteUrl = await page.getByLabel('Invite link').inputValue()
        await button(page, 'Close sheet').click()
        await button(page, 'Leave before lock').click()
        await button(page, 'Leave plan').click()
        await heading(page, 'You left the plan')
        assert.equal(await page.getByRole('heading', { name: 'Meet here' }).count(), 0)
        await page.goto(inviteUrl)
        await heading(page, 'The plan was cancelled')
        assert.equal(await button(page, 'Take the spot as Eli').count(), 0)
      } finally {
        await page.close()
      }
    })

    it('records and exports only consented anonymous timing', async () => {
      const page = await browser.newPage()
      try {
        await openRoute(page)
        await button(page, "I'm open").click()
        await button(page, 'Close sheet').click()
        await openRoute(page, 'research')
        assert(await button(page, 'Download anonymous events').isDisabled())
        await openRoute(page, 'research-privacy')
        await button(page, 'Allow anonymous events').click()
        await page.getByRole('link', { name: 'Back to World' }).click()
        await button(page, "I'm open").click()
        await page.getByRole('radio', { name: /^Make/ }).check()
        await button(page, 'Continue').click()
        await button(page, 'Continue').click()
        await button(page, 'Go live').click()
        await openRoute(page, 'research')
        await page.getByText('Last Pulse setup').waitFor()
        const download = page.waitForEvent('download')
        await button(page, 'Download anonymous events').click()
        const file = await download
        assert.equal(file.suggestedFilename(), 'here-anonymous-events.json')
        const events = JSON.parse(await readFile(await file.path(), 'utf8'))
        assert.deepEqual(events.map(({ name }) => name), ['pulse_opened', 'pulse_activated'])
        assert(events.every((event) => Object.keys(event).sort().join(',') === 'elapsedSeconds,name'))
        await openRoute(page, 'research-privacy')
        await button(page, 'Turn off and clear events').click()
        await openRoute(page, 'research')
        assert(await button(page, 'Download anonymous events').isDisabled())
      } finally {
        await page.close()
      }
    })
  })
}
