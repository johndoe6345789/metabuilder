import { describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'

import { useGamepad } from './use-gamepad'
import { pressedButtons } from './pad-map'
import { controlRows } from './control-rows'

const pad = (down: number[], axes = [0, 0]) => ({
  id: 'Xbox Wireless Controller',
  connected: true,
  axes,
  buttons: Array.from({ length: 17 }, (_, i) => ({
    pressed: down.includes(i),
  })),
})

describe('Xbox controller', () => {
  it('uses SNES positions for six-button consoles', () => {
    expect([...pressedButtons(pad([0, 1, 2, 3]), 'snes')]).toEqual([
      'b',
      'a',
      'y',
      'x',
    ])
  })

  it('puts the jump button on Xbox A for the NES', () => {
    expect([...pressedButtons(pad([0]), 'nes')]).toEqual(['a'])
    expect([...pressedButtons(pad([2]), 'nes')]).toEqual(['b'])
  })

  it('reads the D-pad, left stick, Menu and View', () => {
    const held = pressedButtons(pad([8, 9, 14], [0.9, -0.9]), 'snes')
    expect([...held].sort()).toEqual([
      'left',
      'right',
      'select',
      'start',
      'up',
    ])
  })

  it('ignores a stick that has only drifted', () => {
    expect(pressedButtons(pad([], [0.2, -0.3]), 'snes').size).toBe(0)
  })

  it('sends each press and release once', () => {
    let tick: FrameRequestCallback = () => {}
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      tick = cb
      return 1
    })
    vi.stubGlobal('cancelAnimationFrame', () => {})
    let current = pad([9])
    vi.stubGlobal('navigator', { getGamepads: () => [current] })
    const send = vi.fn(async () => {})
    renderHook(() => useGamepad(true, 'nes', send))
    tick(0)
    tick(1)
    current = pad([])
    tick(2)
    expect(send.mock.calls).toEqual([
      ['start', true],
      ['start', false],
    ])
    vi.unstubAllGlobals()
  })

  it('names Genesis buttons the way the console does', () => {
    const rows = controlRows('genesis')
    expect(rows.find(r => r.action === 'A')?.controller).toBe('X')
    expect(rows.find(r => r.action === 'B')?.controller).toBe('A')
  })
})
