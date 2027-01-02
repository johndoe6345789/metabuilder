'use client'

import { useWhep } from '../../retro-launcher/use-whep'
import s from './Movie.module.scss'

export interface MoviePlayerProps {
  url: string
  title: string
}

export function MoviePlayer({ url, title }: MoviePlayerProps) {
  const { videoRef, error } = useWhep(url)

  return (
    <>
      <video
        ref={videoRef}
        className={s.video}
        aria-label={title}
        autoPlay
        playsInline
        controls
      />
      {error !== null && <p className={s.error}>{error}</p>}
    </>
  )
}
