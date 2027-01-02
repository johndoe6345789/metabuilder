/** Xbox controller (browser "standard" layout) to game button mapping. */
import type { RetroSystem } from '@/hooks/useRetroSession'

export interface PadState {
  buttons: readonly { pressed: boolean }[]
  axes: readonly number[]
}

export const XBOX_NAMES: Partial<Record<number, string>> = {
  0: 'A',
  1: 'B',
  2: 'X',
  3: 'Y',
  4: 'LB',
  5: 'RB',
  6: 'LT',
  7: 'RT',
  8: 'View',
  9: 'Menu',
}

const COMMON: Partial<Record<number, string>> = {
  4: 'l',
  5: 'r',
  6: 'l',
  7: 'r',
  8: 'select',
  9: 'start',
  12: 'up',
  13: 'down',
  14: 'left',
  15: 'right',
}

// Same positions as a SNES pad: bottom is B, right is A.
const SIX_BUTTON = { ...COMMON, 0: 'b', 1: 'a', 2: 'y', 3: 'x' }
// NES and Game Boy games expect the main (jump) button under the thumb.
const TWO_BUTTON = { ...COMMON, 0: 'a', 1: 'a', 2: 'b', 3: 'b' }

export function padMap(
  system: RetroSystem | null
): Partial<Record<number, string>> {
  return system === 'nes' || system === 'gb' || system === 'gba'
    ? TWO_BUTTON
    : SIX_BUTTON
}

const DEAD_ZONE = 0.5

/** The game buttons a controller is holding right now. */
export function pressedButtons(
  pad: PadState,
  system: RetroSystem | null
): Set<string> {
  const map = padMap(system)
  const held = new Set<string>()
  pad.buttons.forEach((button, index) => {
    const name = map[index]
    if (button.pressed && name !== undefined) held.add(name)
  })
  const [x = 0, y = 0] = pad.axes
  if (x < -DEAD_ZONE) held.add('left')
  if (x > DEAD_ZONE) held.add('right')
  if (y < -DEAD_ZONE) held.add('up')
  if (y > DEAD_ZONE) held.add('down')
  return held
}
