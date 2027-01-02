'use client'

import { useWhep } from './use-whep'
import s from '../RetroLauncher.module.scss'

export interface GameStreamProps {
  url: string
  title: string
}

export function GameStream({ url, title }: GameStreamProps) {
  const { videoRef, error } = useWhep(url)

  return (
    <figure className={s.stream}>
      <video
        ref={videoRef}
        className={s.video}
        aria-label={title}
        autoPlay
        playsInline
        controls
      />
      <figcaption>{title}</figcaption>
      {error !== null && <p className={s.error}>{error}</p>}
    </figure>
  )
}
