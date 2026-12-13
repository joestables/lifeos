import { Editor } from '@tiptap/core'
import { describe, expect, it } from 'vitest'
import { BLOCK_MARK } from '@/lib/note-body'
import { noteExtensions } from './extensions'
import { bodyToDoc, docToBody } from './note-doc'

const roundTrip = (md: string) => {
  const editor = new Editor({ extensions: noteExtensions, content: bodyToDoc(md) })
  const out = docToBody(editor.getJSON())
  editor.destroy()
  return out
}

const PHOTO = '3f2a1c4e-0000-4000-8000-000000000001'

describe('NTE-004: a Note body is kept as Markdown (ADR-0046)', () => {
  it.each([
    '- [x] Passport\n- [ ] Plug adapters ×2',
    '- Book teamLab tickets\n- Ask Kenji',
    '1. The Wager\n2. Slow Productivity',
    '**Flights**: BA 5 out *Thu 5 Nov*',
    'Hotel: [hotelgracery.com](https://hotelgracery.com/shinjuku)',
    'Boiler: Worcester Greenstar\n\nStopcock under the sink.',
    'Gate ++B32++, **bold *and italic***',
    '# Tokyo\n\n## Hotel\n\nShinjuku',
    'Before\n\n---\n\nAfter',
  ])('keeps %j as it was', (md) => {
    expect(roundTrip(md)).toBe(md)
  })
})

describe('ADR-0072: blocks, photos and links on their own line', () => {
  it('keeps blocks, an empty one too', () => {
    const md = `# Tokyo\n\n${BLOCK_MARK}\n\n- [ ] Passport\n\n${BLOCK_MARK}\n\n`
    const editor = new Editor({ extensions: noteExtensions, content: bodyToDoc(md) })
    expect(editor.state.doc.childCount).toBe(3)
    expect(docToBody(editor.getJSON())).toBe(md)
    editor.destroy()
  })

  it('a new Note is one empty block', () => {
    const doc = bodyToDoc('')
    expect(doc.content).toHaveLength(1)
    expect(docToBody(doc)).toBe('')
  })

  it('keeps a photo, on its own line among others', () => {
    const md = `Our room\n\n![](photo:${PHOTO})\n\n- [ ] Plug adapters`
    const editor = new Editor({ extensions: noteExtensions, content: bodyToDoc(md) })
    const block = editor.state.doc.child(0)
    expect(block.child(1).type.name).toBe('notePhoto')
    expect(block.child(1).attrs.id).toBe(PHOTO)
    expect(docToBody(editor.getJSON())).toBe(md)
    editor.destroy()
  })

  it('reads a link alone on its line as a card, and one in a sentence as words', () => {
    const md =
      '[Hotel Gracery Shinjuku \\[official\\]](https://gracery.com/shinjuku)\n\nSee [the map](https://maps.app/x) first'
    const editor = new Editor({ extensions: noteExtensions, content: bodyToDoc(md) })
    const block = editor.state.doc.child(0)
    expect(block.child(0).type.name).toBe('linkCard')
    expect(block.child(0).attrs).toEqual({
      href: 'https://gracery.com/shinjuku',
      title: 'Hotel Gracery Shinjuku [official]',
    })
    expect(block.child(1).type.name).toBe('paragraph')
    expect(docToBody(editor.getJSON())).toBe(md)
    editor.destroy()
  })
})
