/** "Sat 14:23" in the viewer's own time zone. */
export function airTime(iso: string): string {
  return new Date(iso).toLocaleString([], {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}
