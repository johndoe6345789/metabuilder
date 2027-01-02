/** The movie channel's endpoints on the media daemon. */

const API = `${
  process.env.NEXT_PUBLIC_MEDIA_API_URL ?? 'http://localhost:8090'
}/api/tv`

export interface Broadcast {
  whep_url: string
  title: string
  start_time: string
  end_time: string
  duration_seconds: number
}

export interface Recording {
  id: string
  title: string
  start_time: string
  duration_seconds: number
  status: 'scheduled' | 'recording' | 'recorded'
}

export interface Library {
  source: 'disk' | 's3'
  folders: { name: string; included: boolean; films: number }[]
}

async function call<T>(path: string, method = 'GET', body?: object) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers:
      body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status.toString()}`)
  return data
}

export const movieApi = {
  tune: (channelId: string) =>
    call<Broadcast>(`/channels/${channelId}/start`, 'POST'),
  recordings: () => call<{ recordings: Recording[] }>('/recordings'),
  record: (programId: string) =>
    call('/recordings', 'POST', { program_id: programId }),
  forget: (id: string) => call(`/recordings/${id}`, 'DELETE'),
  play: (id: string, offset: number) =>
    call<Broadcast>(`/recordings/${id}/play`, 'POST', {
      offset_seconds: offset,
    }),
  library: (channelId: string) =>
    call<Library>(`/channels/${channelId}/library`),
  setLibrary: (channelId: string, change: object) =>
    call<Library>(`/channels/${channelId}/library`, 'POST', change),
}
