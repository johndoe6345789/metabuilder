'use client'

import { useEffect, useRef, useState } from 'react'

const RETRY_MS = 500
const ATTEMPTS = 40

/** Wait for ICE candidates so the offer can be sent in one request. */
function gathered(pc: RTCPeerConnection): Promise<void> {
  if (pc.iceGatheringState === 'complete') return Promise.resolve()
  return new Promise(resolve => {
    const done = () => {
      if (pc.iceGatheringState === 'complete') resolve()
    }
    pc.addEventListener('icegatheringstatechange', done)
    setTimeout(resolve, 1000)
  })
}

/**
 * Plays a WebRTC stream from a WHEP endpoint into the returned video ref.
 * The stream appears shortly after a session starts, so 404s are retried.
 */
export function useWhep(url: string) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (typeof RTCPeerConnection === 'undefined') return
    const pc = new RTCPeerConnection()
    const media = new MediaStream()
    let closed = false

    pc.addTransceiver('video', { direction: 'recvonly' })
    pc.addTransceiver('audio', { direction: 'recvonly' })
    pc.ontrack = event => {
      media.addTrack(event.track)
      if (videoRef.current !== null) videoRef.current.srcObject = media
    }

    const connect = async () => {
      await pc.setLocalDescription(await pc.createOffer())
      await gathered(pc)
      for (let attempt = 0; attempt < ATTEMPTS && !closed; attempt++) {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/sdp' },
          body: pc.localDescription?.sdp,
        })
        if (res.ok) {
          const sdp = await res.text()
          await pc.setRemoteDescription({ type: 'answer', sdp })
          return
        }
        await new Promise(resolve => setTimeout(resolve, RETRY_MS))
      }
      if (!closed) setError('The game stream did not start')
    }

    connect().catch(() => {
      if (!closed) setError('Could not connect to the game stream')
    })

    return () => {
      closed = true
      pc.close()
    }
  }, [url])

  return { videoRef, error }
}
