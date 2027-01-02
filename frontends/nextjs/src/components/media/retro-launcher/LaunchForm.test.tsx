import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import { LaunchForm } from './LaunchForm'

const base = {
  system: null,
  onSystemChange: vi.fn(),
  query: '',
  onQueryChange: vi.fn(),
  roms: [{ name: 'Mario', path: 'nes/Mario.zip' }],
  romPath: '',
  onRomChange: vi.fn(),
  loading: false,
  error: null,
  onLaunch: vi.fn(),
}

describe('LaunchForm', () => {
  it('disables Launch with no system or game chosen', () => {
    render(<LaunchForm {...base} />)
    const button = screen.getByText(/Launch/).closest('button')
    expect(button?.disabled).toBe(true)
  })

  it('enables Launch once a system and game are chosen', () => {
    render(<LaunchForm {...base} system="nes" romPath="nes/Mario.zip" />)
    const button = screen.getByText('Launch NES game').closest('button')
    expect(button?.disabled).toBe(false)
  })

  it('shows the loading label while launching', () => {
    render(<LaunchForm {...base} loading />)
    expect(screen.getByText('Launching…')).toBeTruthy()
  })

  it('shows an error message when given one', () => {
    render(<LaunchForm {...base} error="Failed to start" />)
    expect(screen.getByText('Failed to start')).toBeTruthy()
  })

  it('reports search and game changes', () => {
    const onQueryChange = vi.fn()
    const onRomChange = vi.fn()
    render(
      <LaunchForm
        {...base}
        onQueryChange={onQueryChange}
        onRomChange={onRomChange}
      />
    )
    fireEvent.change(screen.getByPlaceholderText(/game's name/), {
      target: { value: 'mar' },
    })
    fireEvent.change(screen.getByLabelText('Game'), {
      target: { value: 'nes/Mario.zip' },
    })
    expect(onQueryChange).toHaveBeenCalledWith('mar')
    expect(onRomChange).toHaveBeenCalledWith('nes/Mario.zip')
  })

  it('calls onLaunch when clicked', () => {
    const onLaunch = vi.fn()
    render(
      <LaunchForm
        {...base}
        system="nes"
        romPath="nes/Mario.zip"
        onLaunch={onLaunch}
      />
    )
    fireEvent.click(screen.getByText('Launch NES game'))
    expect(onLaunch).toHaveBeenCalledOnce()
  })
})
