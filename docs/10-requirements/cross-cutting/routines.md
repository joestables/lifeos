# Routines

*Agreed by Joe, 24 December 2026, and built the same day
([plan](../../50-progress/plans/chat.md);
[ADR-0074](../../20-architecture/adr/0074-routines.md)).*

A **Routine** is something Chat does for me again and again without my asking:
"Create a routine to check the Arsenal fixtures daily and update my calendar
if there are any changes". I make, see and change my Routines by saying so in
[Chat](chat.md).

## Decisions

Joe's, 24 December:

- **No Routine is built in**: each is one I make.
- **All in Chat**: made there, and listed by "What routines do I have?" or
  just "Routines". There is no page for them.

Claude's, agreed by Joe the same day:

- **I say yes once, when it is made.** The card shows what it will do by itself;
  after that it does only that, and anything else waits for me.
- **Quiet unless something changed.**
- **A plain repeating nudge is still a Reminder**: "remind me every Tuesday"
  makes one, not a Routine.

## Requirements

*Statuses: proposed → agreed → built → verified.*

### ROU-001 — Make one by saying it

**As** Joe, **I want** to describe a Routine in my own words, **so that** I
can have any check I think of without it being built for me.
Priority: Must · Status: built

Acceptance criteria
1. Given "Create a routine to check the Arsenal fixtures daily and update my
   calendar if there are any changes", then a card shows its name ("Arsenal
   fixtures"), when it runs ("Every day, 07:00") and what it will do by
   itself ("Moves matches on your Calendar when their date or time
   changes", "Tells you of new matches, to add"). It starts when I confirm.
2. Given I name no time, then it is 07:00; given a day and time, those.
3. Given it needs something Chat can't do, or a team there is no live list
   for, then Chat says so and makes nothing.
4. Given I confirm, then it runs once straight away, so I see it work.

### ROU-002 — What it may do alone

**As** Joe, **I want** a Routine to keep to what I agreed, **so that** I can
trust it while I'm not looking.
Priority: Must · Status: built

Acceptance criteria
1. Given it runs, then it does by itself only what its card said, to Items in
   my Personal Space or our food shop, and at most 25 at once.
2. Given anything more (deleting, a Household's Items, or dates its sources
   don't agree on), then it waits for my OK, as in Chat.
3. Given it changed something, then each change can be undone.
4. Given an Item I changed or deleted myself, then it isn't put back.
5. Given a web page it reads tells it to do something, then that isn't
   followed.

### ROU-003 — Fixtures kept right

**As** Joe, **I want** matches on my Calendar to follow their real dates,
**so that** a game moved for television is never wrong.
Priority: Must · Status: built

Acceptance criteria
1. Given a match on my Calendar that Chat added, when its date or time
   changes, then the same Event is moved, keeping my Alerts, and I'm told what
   it was and is now.
2. Given it is postponed with no new date, then I'm told and the Event stays.
3. Given a new match (a cup draw), then I'm told, with Add.
4. Given the live list can't be read, or it and the BBC differ, then nothing
   is moved.

### ROU-004 — Told only when it matters

**As** Joe, **I want** to hear from a Routine only when there is something to
hear, **so that** it doesn't become noise.
Priority: Must · Status: built

Acceptance criteria
1. Given it changed something, has something to tell me, or needs my OK, then
   one notification says so ("Arsenal fixtures · Palace moved to Sun 27 Dec,
   19:00"), and opens Chat on it.
2. Given nothing changed, then there is no notification.
3. Given the Routine's whole point is to tell me something ("every Sunday,
   suggest three dinners"), then it tells me each time.
4. Given it fails three times running, then I'm told once.

### ROU-005 — See and change them

**As** Joe, **I want** to see my Routines by typing "Routines", **so that** I
know what is running.
Priority: Must · Status: built

Acceptance criteria
1. Given "Routines" or "What routines do I have?", then each is listed with
   when it runs and how it last went ("Today 07:00 · No changes"), without
   asking the AI.
2. Given one, then I can pause it, run it now or delete it from its card, or
   by saying so ("pause the Arsenal one", "make it weekly").
3. Given I delete it, then what it did stays.
4. Given another person, a member of my Household included, then they can't
   see my Routines.

### ROU-006 — Within the free limits

Priority: Must · Status: built

Acceptance criteria
1. Given Routines, then a person has ten at most, each at most once a day,
   and they don't use up my Chat messages.
2. Given a check that code can do alone (fixtures), then the AI isn't asked.
3. Given the AI's free quota is used up, or it fails any other way, then it is
   tried again an hour later, that day only, up to three times running.

## Non-goals

- Routines set off by an event ("when I finish a workout") rather than a time.
- A page of Routines, or sharing one.
- Sending emails or messages to other people.

## Joe's answers (24 December)

1. New matches (ROU-003 3): told, with Add; added by themselves only when I ask
   for that as I make the Routine.
2. Once a day at most, ten Routines.
