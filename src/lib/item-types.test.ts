import { describe, expect, it } from 'vitest'
import { convertTargets, itemTitle, offered, opensAsPage, typeLook } from './item-types'

describe('Types in the app', () => {
  it('ITM-004: offers only conversions into Types the app has yet', () => {
    // A Note, with its text, never becomes a Reminder (RMD-006), nor a food
    // shop (ADR-0069).
    expect(convertTargets('note').map((t) => t.key)).toEqual(['event', 'recipe', 'task'])
    expect(convertTargets('task').map((t) => t.key)).toEqual(['event', 'reminder'])
    expect(convertTargets('event').map((t) => t.key)).toEqual(['reminder', 'task'])
    expect(convertTargets('reminder').map((t) => t.key)).toEqual(['event', 'task'])
  })

  it('offers the stage being built only its Types built so far', () => {
    expect([offered('task'), offered('recipe'), offered('variation'), offered('meal')]).toEqual([
      true,
      true,
      true,
      true,
    ])
    // Stage 4b's, from its step 5; no List or Thought since ADR-0072.
    expect([offered('shopping_list'), offered('list'), offered('thought')]).toEqual([
      true,
      false,
      false,
    ])
    // Stage 5's, built alongside it: a Workout on Plan's filter and Add (PLN-004, PLN-006).
    expect([offered('workout'), offered('exercise'), offered('goal')]).toEqual([true, true, false])
  })

  it('ADR-0069: a food shop lives on Recipes', () => {
    expect([typeLook('shopping_list').home, typeLook('shopping_list').colour]).toEqual([
      '/recipes',
      'green',
    ])
  })

  it('ITM-001: a Task opens in a popup everywhere; a Note on its own page on a phone', () => {
    expect([opensAsPage('task', false), opensAsPage('task', true)]).toEqual([false, false])
    expect([opensAsPage('note', false), opensAsPage('note', true)]).toEqual([false, true])
  })

  it('NTE-001: an Item with no title is named by its first line', () => {
    expect(itemTitle({ title: '', body: '\n  Boiler: Worcester\nserviced' })).toBe(
      'Boiler: Worcester',
    )
    expect(itemTitle({ title: ' ', body: null })).toBe('Untitled')
  })

  it('ADR-0043: each Type has its colour and home', () => {
    expect(typeLook('task')).toMatchObject({ colour: 'blue', mark: 'starred', home: '/calendar' })
    expect(typeLook('note')).toMatchObject({ colour: 'yellow', home: '/notes' })
    expect(typeLook('recipe')).toMatchObject({
      colour: 'green',
      mark: 'favourited',
      home: '/recipes',
    })
  })
})
