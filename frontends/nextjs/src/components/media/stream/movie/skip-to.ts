/** Where a skip of `by` seconds lands, kept inside the film. */
export function skipTo(
  offset: number,
  elapsed: number,
  by: number,
  duration: number
): number {
  const target = Math.floor(offset + elapsed + by)
  return Math.max(0, Math.min(target, Math.max(0, duration - 10)))
}
