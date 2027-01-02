/** Rows of the controls guide, derived from the real mappings. */
import type { RetroSystem } from '@/hooks/useRetroSession'
import { KEY_MAP } from './key-map'
import { XBOX_NAMES, padMap } from './pad-map'

export interface ControlRow {
  action: string
  keyboard: string
  controller: string
}

type Labels = [button: string, label: string][]

const START: Labels = [['start', 'Start'], ['select', 'Select']]
const TWO: Labels = [['a', 'A'], ['b', 'B']]
const SNES: Labels = [
  ...TWO,
  ['x', 'X'],
  ['y', 'Y'],
  ['l', 'L'],
  ['r', 'R'],
  ...START,
]

const LABELS: Partial<Record<RetroSystem, Labels>> = {
  nes: [...TWO, ...START],
  gb: [...TWO, ...START],
  gba: [...TWO, ['l', 'L'], ['r', 'R'], ...START],
  snes: SNES,
  genesis: [
    ['y', 'A'],
    ['b', 'B'],
    ['a', 'C'],
    ['l', 'X'],
    ['x', 'Y'],
    ['r', 'Z'],
    ['start', 'Start'],
    ['select', 'Mode'],
  ],
}

function keysFor(button: string): string {
  return Object.entries(KEY_MAP)
    .filter(([, name]) => name === button)
    .map(([key]) => (key.length === 1 ? key.toUpperCase() : key))
    .join(' or ')
}

function padFor(button: string, system: RetroSystem | null): string {
  return Object.entries(padMap(system))
    .filter(([, name]) => name === button)
    .map(([index]) => XBOX_NAMES[Number(index)])
    .filter(label => label !== undefined)
    .join(' or ')
}

export function controlRows(system: RetroSystem | null): ControlRow[] {
  const labels = (system !== null ? LABELS[system] : undefined) ?? SNES
  return [
    {
      action: 'Move',
      keyboard: 'Arrow keys',
      controller: 'D-pad or left stick',
    },
    ...labels.map(([button, label]) => ({
      action: label,
      keyboard: keysFor(button),
      controller: padFor(button, system),
    })),
  ]
}
