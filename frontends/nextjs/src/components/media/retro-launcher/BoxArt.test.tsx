import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import { BoxArt } from './BoxArt'
import { boxArtUrl } from './box-art-url'

const NES = 'Nintendo - Nintendo Entertainment System (Headered)'

describe('box art', () => {
  it('drops "(Headered)" and the file extension', () => {
    expect(boxArtUrl(`${NES}/Super Mario Bros. (World).zip`)).toBe(
      'https://thumbnails.libretro.com/' +
        'Nintendo%20-%20Nintendo%20Entertainment%20System/' +
        'Named_Boxarts/Super%20Mario%20Bros.%20(World).png'
    )
  })

  it("replaces the characters libretro can't name files with", () => {
    expect(boxArtUrl('Sega - Mega Drive - Genesis/A & B (USA).zip')).toContain(
      'A%20_%20B%20(USA).png'
    )
  })

  it('says so when a game has no cover', () => {
    render(<BoxArt romPath={`${NES}/Nothing.zip`} />)
    fireEvent.error(screen.getByAltText('Box art'))
    expect(screen.getByText('No box art for this game.')).toBeTruthy()
  })
})
