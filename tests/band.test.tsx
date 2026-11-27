import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'usage-band',
  component: 'AbovePrompt',
  surface: 'desktop',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

const RUN = {
  command: 'usage-band',
  args: '',
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 80 },
} as const

test('✕ hides the band and /usage-band brings it back', async ($, on) => {
  const store: Record<string, unknown> = {}
  on('store.get', (_, e) => ({ value: store[e.key] }))
  on('store.set', (_, e) => ((store[e.key] = e.value), { value: undefined }))
  on('command.register', () => ({ value: { command: 'usage-band' } }))
  on('session.usage', () => ({
    value: { startedAt: 0, context: { tokens: 90_000, window: 200_000, percent: 45 }, rateLimits: [{ kind: 'five_hour', percentUsed: 23 }] },
  }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('clock.now', () => ({ value: 0 }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount(BAND)
  expect((await ui.find({ type: 'Text', text: /23%/ }))?.text).toBe('23%')

  expect((await ui.find({ type: 'Text', text: /90k/ }))?.text).toBe('90k/200k')

  await ui.press({ key: 'hide' })
  expect(await ui.find({ type: 'Text', text: /23%/ })).toBeUndefined()
  expect(store.hidden).toBe(true)

  await $.command.run(RUN)
  expect((await ui.find({ type: 'Text', text: /23%/ }))?.text).toBe('23%')
  expect(await $.command.run(RUN)).toMatchObject({ text: expect.stringContaining('hidden') })
  expect(await ui.find({ type: 'Text', text: /23%/ })).toBeUndefined()
  await ui.unmount()
})
