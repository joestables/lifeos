import { describe, expect, it } from 'vitest'
import { onlyAReminder, saysNo, saysYes, withoutRemindMe } from './index.ts'

describe('CHT-008 1: a plain reminder is read on the device', () => {
  it.each(['Remind me 9am tomorrow to text John', 'remind me to call mum fri 6pm'])('%s', (t) =>
    expect(onlyAReminder(t)).toBe(true),
  )
  it.each([
    'Remind me 9am tomorrow to text John and buy milk',
    'Remind me every Tuesday to put the bins out',
    'Remind me what I cooked last week?',
    'remind me an hour before dinner on Friday',
    'What is on at 9am tomorrow',
    // Asks, or means something said before: never a Reminder called that.
    'Remind me what I have on at 5pm tomorrow',
    'remind me about that at 9am tomorrow',
    'Remind me at 9 instead',
    'Remind me weekdays at 8am to stretch',
  ])('asks the AI: %s', (t) => expect(onlyAReminder(t)).toBe(false))
  it('leaves the words for the title', () => {
    expect(withoutRemindMe('Remind me to call mum fri 6pm')).toBe('call mum fri 6pm')
    expect(withoutRemindMe('Remind me 9am tomorrow to text John')).toBe('9am tomorrow to text John')
  })
})

it('CHT-005 2: a plain yes or no answers what waits', () => {
  expect(['Yes', 'ok!', 'add them all', 'Yes please'].every(saysYes)).toBe(true)
  expect(saysYes('yes but not the Fulham one')).toBe(false)
  expect(['no', 'never mind', 'Cancel'].every(saysNo)).toBe(true)
  expect(saysNo('no, move it to Friday')).toBe(false)
})
