import { atom, read, update } from 'claude-code'
import type { CoreEngineInterface, Register } from 'claude-code'

import type { Context, Limit } from '../types'

const limits = atom({ plugin: 'usage-band', key: 'limits' } as const, [] as Limit[])
const context = atom({ plugin: 'usage-band', key: 'context' } as const, null as Context | null)

// the store keeps the choice across sessions; it does not redraw by itself, so invalidate
const setHidden = async ($: Pick<CoreEngineInterface, 'store' | 'ui'>, value: boolean) => {
  await $.store.set('hidden', value)
  $.ui.invalidate('ui.render')
}
const isHidden = async ($: Pick<CoreEngineInterface, 'store'>) => Boolean(await $.store.get('hidden'))

const LABELS: Record<string, string> = { five_hour: '5h:', seven_day: 'Week:' }

const left = (resetsAt: string | undefined, now: number) => {
  const ms = resetsAt ? Date.parse(resetsAt) - now : NaN
  if (!(ms > 0)) return ''
  const h = Math.floor(ms / 3_600_000)
  const m = Math.floor((ms % 3_600_000) / 60_000)
  return h >= 24 ? `${Math.floor(h / 24)}d ${h % 24}h` : `${h}h ${m}m`
}

const k = (n: number) => (n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)}M` : `${Math.round(n / 1000)}k`)

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'usage-band', description: 'Show or hide the usage line (5h, week, context)' })
    const usage = await $.session.usage()
    await update($, limits, () => usage.rateLimits)
    await update($, context, () => usage.context)
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    await update($, limits, () => e.rateLimits)
    await update($, context, () => e.context)
    return next(e)
  })

  on('command.run', { command: 'usage-band' }, async $ => {
    const hide = !(await isHidden($))
    await setHidden($, hide)
    return { text: hide ? 'usage-band is hidden. Type /usage-band to show it again.' : 'usage-band is shown.' }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const now = await $.clock.now()
    const ctx = await read($, context)
    const items = (await read($, limits)).map(l => ({
      key: l.kind,
      label: LABELS[l.kind] ?? l.kind,
      percent: l.percentUsed,
      detail: left(l.resetsAt, now),
    }))
    if (ctx?.tokens !== undefined && ctx.percent !== undefined) {
      items.push({ key: 'context', label: 'Context:', percent: ctx.percent, detail: `${k(ctx.tokens)}/${k(ctx.window)}` })
    }
    if (e.props.hasSurvey || items.length === 0 || (await isHidden($))) return next(e)

    const { Box, Button, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="row" gap="md">
        {items.map(i => {
          const tone = i.percent >= 90 ? 'error' : i.percent >= 70 ? 'warning' : 'success'
          return (
            <Box key={i.key} flexDirection="row" gap="xs">
              <Text size="caption" weight="semibold" color="claude">{i.label}</Text>
              <Text size="caption" bold tabular color={tone}>{Math.round(i.percent)}%</Text>
              <Text size="caption" tabular dimColor>{i.detail}</Text>
            </Box>
          )
        })}
        <Button key="hide" label="✕" plain dimColor onPress={() => setHidden($, true)} />
      </Box>
    )
  })
}
