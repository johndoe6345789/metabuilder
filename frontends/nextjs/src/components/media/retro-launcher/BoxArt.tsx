'use client'

import { useState } from 'react'
import { boxArtUrl } from './box-art-url'
import s from '../RetroLauncher.module.scss'

/** Cover of the chosen game. Give it a `key` of the path, so a missing
 *  cover does not carry over to the next game. */
export function BoxArt({ romPath }: { romPath: string }) {
  const [missing, setMissing] = useState(false)
  const url = boxArtUrl(romPath)

  if (url === null || missing) {
    return <p className={s.keyHint}>No box art for this game.</p>
  }
  return (
    // Served by libretro, so next/image has nothing to optimise.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={s.boxArt}
      src={url}
      alt="Box art"
      referrerPolicy="no-referrer"
      onError={() => {
        setMissing(true)
      }}
    />
  )
}
