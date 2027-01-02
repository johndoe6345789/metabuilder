'use client'

import type { RetroSystem } from '@/hooks/useRetroSession'
import { controlRows } from './control-rows'
import s from '../RetroLauncher.module.scss'

export interface ControlsGuideProps {
  system: RetroSystem | null
  padName: string | null
}

export function ControlsGuide({ system, padName }: ControlsGuideProps) {
  return (
    <section className={s.guide} aria-label="Controls">
      <table className={s.guideTable}>
        <thead>
          <tr>
            <th scope="col">Controls</th>
            <th scope="col">Keyboard</th>
            <th scope="col">Xbox controller</th>
          </tr>
        </thead>
        <tbody>
          {controlRows(system).map(row => (
            <tr key={row.action}>
              <th scope="row">{row.action}</th>
              <td>{row.keyboard}</td>
              <td>{row.controller}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={s.keyHint}>
        Mouse or touch: click and hold the on-screen buttons shown while a
        game is running.
      </p>
      <p className={s.keyHint} role="status">
        {padName === null
          ? 'No controller detected. Connect one, then press any button.'
          : `Controller connected: ${padName}`}
      </p>
    </section>
  )
}
