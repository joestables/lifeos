import { describe, expect, it } from 'vitest'
import { numbersShown } from './pages'

describe('numbersShown', () => {
  it('shows every page up to seven', () => {
    expect(numbersShown(0, 1)).toEqual([0])
    expect(numbersShown(3, 7)).toEqual([0, 1, 2, 3, 4, 5, 6])
  })
  it('past seven, the first, the last and those beside the current one', () => {
    expect(numbersShown(0, 10)).toEqual([0, 1, null, 9])
    expect(numbersShown(5, 10)).toEqual([0, null, 4, 5, 6, null, 9])
    expect(numbersShown(9, 10)).toEqual([0, null, 8, 9])
    expect(numbersShown(2, 10)).toEqual([0, 1, 2, 3, null, 9])
  })
})
