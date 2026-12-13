import { describe, expect, it } from 'vitest'
import { itemTitle } from './item-types'
import { BLOCK_MARK, joinBlocks, photoIdOf, photoIds, splitBlocks } from './note-body'

const A = '3f2a1c4e-0000-4000-8000-000000000001'
const B = '3f2a1c4e-0000-4000-8000-000000000002'

describe("ADR-0072: a Note's body in blocks", () => {
  it('a body without blocks is one block, an empty one too', () => {
    expect(splitBlocks('Milk\n\n- [ ] Eggs')).toEqual(['Milk\n\n- [ ] Eggs'])
    expect(splitBlocks(null)).toEqual([''])
  })

  it('splits on the block line and joins back as it was', () => {
    const body = `# Tokyo\n\n${BLOCK_MARK}\n\n- [ ] Passport\n\n${BLOCK_MARK}\n\n`
    expect(splitBlocks(body)).toEqual(['# Tokyo', '- [ ] Passport', ''])
    expect(joinBlocks(splitBlocks(body))).toBe(body)
  })

  it("finds a body's photos in order", () => {
    expect(photoIds(`![](photo:${A})\n\nHi ![x](photo:${B})`)).toEqual([A, B])
    expect(photoIdOf(`photo:${A}`)).toBe(A)
    expect(photoIdOf('https://x.com/a.png')).toBeUndefined()
  })

  it("NTE-001: an untitled Note's name passes over photos and dividers", () => {
    expect(itemTitle({ title: '', body: `![](photo:${A})\n\n---\n\n## Packing` })).toBe('Packing')
  })
})
