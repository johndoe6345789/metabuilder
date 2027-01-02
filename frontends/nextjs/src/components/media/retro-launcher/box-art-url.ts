/** Box art lives in libretro's public thumbnail collection, which is named
 *  after the same No-Intro file names the ROM library uses. */
const BASE = 'https://thumbnails.libretro.com'

export function boxArtUrl(romPath: string): string | null {
  const [folder, file] = romPath.split('/')
  if (folder === undefined || file === undefined) return null
  // The library keeps "(Headered)" NES dumps; the art set has no suffix.
  const playlist = folder.replace(' (Headered)', '')
  // libretro swaps characters that are not allowed in file names for "_".
  const name = file.replace(/\.[^.]+$/, '').replace(/[&*/:`<>?\\|"]/g, '_')
  return [playlist, 'Named_Boxarts', `${name}.png`]
    .map(encodeURIComponent)
    .reduce((url, part) => `${url}/${part}`, BASE)
}
