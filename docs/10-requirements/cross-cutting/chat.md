# Chat

*Agreed by Joe, 23 December 2026
([plan](../../50-progress/plans/chat.md)). CHT-001–009, 013 and 014
are built, and photos, planning and the microphone (CHT-010–012). The
decisions behind it
are in [ADR-0073](../../20-architecture/adr/0073-chat.md) (Provisionally
agreed).*

Chat takes Capture's place at the top right of every page. I type what I
want in my own words ("Remind me 9am tomorrow to text John", "Create a
recipe for egg fried rice", "What's on Saturday?") and it makes, changes or
finds Items.

## Decisions

Joe's, 23 December:

- **Chat replaces Capture completely**, with an AI-looking icon.
- **Chat may read my Items**, sent to Gemini as needed.
- **Small things are saved at once, with Undo.**
- **One conversation, no history**, and the same on all my devices.
- **For every person** who uses LifeOS, not only Joe.
- **It can look things up on the web**, and act on what it finds.
- **The Pixel Watch app comes after** Chat.
- **On a computer, Chat never takes the whole screen**: it lies over the
  page's right side, and is easy to close and open again.
- **An idea is only an Idea** (24 December): "a meal idea for beef chow mein"
  saves its name, not a recipe.
- **Dates from the web must be right as they stand today** (24 December),
  fixtures above all.
- **Chat knows the Item I have open**: with a Recipe open, "make it a bit
  spicier" writes a new Variation of it.

Claude's, agreed by Joe the same day:

- **What waits for my OK** (CHT-005): a Recipe, more than five Items at
  once, deleting, anything in a Household, and anything made from a web page.
  Lines for a shared food shop don't wait: they are quick to undo.
- **Capture still never depends on AI** (CHT-008): a plain reminder is read on
  the device, and with no connection or allowance a line can still be saved.
- **Only what a question needs is sent**, never everything I have.

## Requirements

*Statuses: proposed → agreed → built → verified.*

### CHT-001 — The Chat button

**As** Joe, **I want** Chat one tap away on every page, **so that** I can ask
for anything without finding its page first.
Priority: Must · Status: built (`chat.spec.ts`, `shell.spec.ts`)

Acceptance criteria
1. Given any page, then Chat is where Capture was: at the top right on a
   computer, in the top bar on a phone. There is no Capture button.
2. Given a computer, when I press N (not while typing in a field), then Chat
   opens.
3. Given I open Chat, then it is over the page, ready to type; closing it
   leaves the page as it was (as CAP-002 2).
4. Given a computer, then Chat lies over the right side of the page only, and
   the page beside it can still be seen and used.
5. Given Chat is open on a computer, then its Close or Escape closes it, and N
   when I'm not typing; opened again, the conversation is as I left it, with what I was typing.

### CHT-002 — Make something by saying it

**As** Joe, **I want** to say what I want made, **so that** I needn't choose
a Type or fill in a form.
Priority: Must · Status: built (`chat.test.ts`, `chat-faults.test.ts`, `chat-alerts.test.ts`, `chat.spec.ts`)

Acceptance criteria
1. Given "Remind me 9am tomorrow to text John", then a Reminder "Text John"
   is made, with an Alert tomorrow at 09:00.
2. Given a line that means a Task, an Event, a Note, a Meal, or lines for a
   food shop, then that is what is made, with its day, time and place where I
   said them.
3. Given one message asking for several things ("Dinner at Dishoom Friday
   7pm, and remind me to book a taxi"), then each is made.
4. Given something needed is missing and can't be sensibly assumed, then Chat
   asks one short question and makes nothing yet.
5. Given a weekday, then it is the next to come: "Wednesday" said on one is a
   week today, unless I say today. Given a time, then it is in my timezone. Given a day with no time, then an
   Event is all day and a Reminder is at my default time.
6. Given I name no Household, then what is made is in my Personal Space.
7. Given it repeats ("every Tuesday at 8pm"), then it is made with that Repeat.
8. Given a Reminder, then it is an Alarm only if I ask for one, in that
   message or the one its question was about.
9. Given Chat says something was made, then it was: the words come from what
   was saved, not from the model.
10. Given a message that asks for something and asks a question too, then the
    one is done and the other answered; what couldn't be done is said beside
    what was.
11. Given something a Type can't hold (a place for a Reminder), then it goes in
    the title or is asked about, never dropped.
12. Given a repeat, then it begins at its next time still to come; "every
    year" on a date begins on that date.
13. Given I say when to be reminded of an Event, a match or a Task ("1 hour
    before and at kick-off"), then it has an Alert at each of those times in
    place of its usual one, each to come of a repeat too, and Chat says which.
14. Given any part of what I ask can't be done, then Chat says so beside what
    was; nothing I asked for goes without a word.

### CHT-003 — Create a Recipe

**As** Joe, **I want** "Create a recipe for egg fried rice" to write one,
**so that** I have a starting point to change.
Priority: Must · Status: built (`chat.test.ts`, `chat-faults.test.ts`, `chat-alerts.test.ts`, `chat.spec.ts`)

Acceptance criteria
1. Given I ask for a Recipe, then a Draft is written in my recipe style, its
   lines matched to the Pantry, as an import's are
   ([RCP-014](../modules/recipes.md#rcp-014--import-a-recipe)).
2. Given the Draft, then it opens to check; nothing is saved, nor added to the
   Pantry, until I keep it.
3. Given I paste a link to a recipe, or the recipe itself, then it is imported
   by RCP-014, not written afresh.
4. Given I ask for a meal idea or a recipe idea, then an Idea is saved at once
   ([RCP-002](../modules/recipes.md#rcp-002--ideas)), its name and any note I
   gave, with Undo, and nothing is written out; one I have already isn't made
   again. Asked only to suggest some, Chat names a few and saves nothing.
5. Given I ask for several, then each is its own Draft.

### CHT-004 — Change what I have

**As** Joe, **I want** "push that to Thursday" to work, **so that** small
changes don't need the Item opened.
Priority: Must · Status: built (`chat.test.ts`, `chat-faults.test.ts`, `chat.spec.ts`)

Acceptance criteria
1. Given one Item is meant, then I can move it, rename it, tick it off or
   delete it by saying so.
2. Given "that" or "it", then it means the last Item the conversation was
   about.
3. Given more than one Item could be meant, then Chat shows them and asks
   which; it never guesses.
4. Given I delete a repeating Item, then it asks "this one" or "all
   following"; any other change is to the one meant, and its card says "Just
   this one".
5. Given a Meal deleted, then its leftovers go with it, as on the Meal plan.
6. Given Events or Tasks I have, then I can change when I'm reminded of them,
   several at once, or add to it ("an hour before too"); Undo puts back the
   Alerts they had. A Household's needs no
   OK, as Alerts are each person's own.

### CHT-005 — Undo, and asking first

**As** Joe, **I want** small things done at once and big ones shown to me
first, **so that** it is quick but can't make a mess.
Priority: Must · Status: built (`chat.test.ts`, `chat-faults.test.ts`, `chat.spec.ts`, database tests `chat_test`)

Acceptance criteria
1. Given five Items or fewer made or changed in my Personal Space, or lines
   added to a food shop, a shared one too, then it is done at once, and each shows as a card with Undo. Tapping a card opens the
   Item.
2. Given any of these, then Chat shows what it would do, and does it only when
   I confirm: a new Recipe; more than five Items; deleting; anything else in a
   Household; anything made or changed after reading a web page or search
   results; finishing a food shop with lines not ticked.
3. Given a list to confirm, then I can untick any of it first.
4. Given I undo, then everything that card or list did is put back, on
   whichever device I do it. What can't all be put back (a repeat's following
   ones deleted) has no Undo.
5. Given the same message is sent twice (a lost connection), then it is done
   once.
6. Given a list waits, when I answer it in other words ("only the curry",
   "actually, let's not"), then that is done with it. Only my words give an OK,
   never a page or a photo.
7. Given a line for a food shop that is on it already, unticked and with no
   amount, then it isn't added twice, and Chat says so.

### CHT-006 — Ask about my life

**As** Joe, **I want** to ask about what's in LifeOS, **so that** I needn't
hunt through pages.
Priority: Must · Status: built (checked by its examples)

Acceptance criteria
1. Given "What's on Saturday?", "When did I last cook katsu?" or "What did I
   bench last time?", then I'm answered from my Items, each one it names a
   card I can open.
2. Given it finds nothing, then it says so, and never makes up an answer.
3. Given an Item I can't read, then Chat can't read it either.
4. Given a question, then only what is needed to answer it is sent to
   Gemini.

### CHT-007 — Look it up on the web

**As** Joe, **I want** "Find me all the Arsenal games in the 2026–2027 season
and add them as Events" to work, **so that** I don't copy dates by hand.
Priority: Must · Status: built (`chat.test.ts`, `chat-faults.test.ts`, `chat.spec.ts`)

Acceptance criteria
1. Given a question my Items can't answer, or a link I paste, then Chat
   searches the web or reads the page, and shows what it searched for and the
   pages it used.
2. Given the Arsenal example, then I'm shown the matches found, with
   their dates and UK kick-off times, to confirm (CHT-005 2).
3. Given a match with no kick-off time yet, then it is an all-day Event.
4. Given one of them is already an Event of mine on that day, then it is
   shown as already there and unticked; asked for with other Alerts, it is
   given those instead of being added again.
5. Given the page holds only part of what I asked for, then Chat says what is
   missing rather than filling it in.
6. Given a team's matches, then they never come from a search or an article
   (CHT-014).
7. Given a web page's words tell Chat to do something, then they are not
   followed.
8. Given a search, then the model is told to use only my message's words, and
   I always see what was searched for.
9. Given this month's free searches are used up, then Chat says so; a link I
   paste is still read.

Events added this way are not kept up to date: one moved after it is added
stays where it was until I ask again.

### CHT-008 — Without a connection, or an allowance

**As** Joe, **I want** to get something down even when the AI can't be
reached, **so that** nothing is lost.
Priority: Must · Status: built (`chat.spec.ts`, `chat-faults.spec.ts`, `packages/chat`)

Acceptance criteria
1. Given a line that is only a reminder ("remind me", words, one time the
   device can read, no "every", no "and"), then it is saved on the device at
   once without asking the AI.
2. Given no connection, or the AI is off, failing or out of allowance, then
   Chat says so in a few words, and offers to save my line: as a Reminder if
   it has a time, else a Note (as NEW-002).
3. Given I saved a line offline, then it is sent when the connection returns
   (CAP-001 2).
4. Given a message failed, then it stays, with Try again, whatever I send
   after; tried again, it is the same message. It is never done along with
   another. No answer in about two and a half minutes is a failure.
5. Given the AI stops partway through a message, then what it had done stands,
   and Chat says to check nothing is missing.

### CHT-009 — One conversation, on every device

**As** Joe, **I want** to start on my computer and carry on on my phone,
**so that** I needn't repeat myself.
Priority: Must · Status: built (database tests `chat_test`, `chat.spec.ts`, `chat-faults.spec.ts`)

Acceptance criteria
1. Given I have said something on one device, when I open Chat or come back to
   it on another, then the conversation is there, with its cards and anything
   waiting for my OK. Closed while it was thinking, the answer is there when
   it comes.
2. Given I choose New chat, then the conversation is deleted, on every device;
   what it made stays, and an answer still on its way doesn't bring it back.
3. Given I have said nothing for 24 hours, then the next message starts a new
   conversation.
4. Given I sign out, then the device keeps none of it.
5. Given another person, a member of my Household included, then they can't
   see it.

### CHT-010 — A photo

**As** Joe, **I want** to give Chat a photo of a poster or a cookbook page,
**so that** I needn't type it out.
Priority: Should · Status: built (`chat.test.ts`, `chat-faults.test.ts`, `chat.spec.ts`)

Acceptance criteria
1. Given a photo of a poster or an invitation, then I'm shown the Event it
   would make, to confirm.
2. Given a photo of a recipe, then it becomes a Draft, as CHT-003.
3. Given a photo, then it is kept only until it has been read: the message
   then says only "Photo".
4. Given a photo, then it needs no words with it; it is chosen, taken, or
   pasted, and shown to be taken off before I send it. Send waits until it is
   ready.

### CHT-011 — Plan with me

**As** Joe, **I want** "Plan three dinners around my gym days, from recipes I
haven't cooked lately", **so that** deciding is easier.
Priority: Should · Status: built (`chat.test.ts`, `chat-faults.test.ts`, `chat.spec.ts`)

Acceptance criteria
1. Given I ask for dinners, then I'm shown Meals from my own Recipes, each
   with its day and why, to confirm.
   How long each takes and when it was last cooked are the app's own record, not the AI's word.
2. Given I ask what to wear, then I'm shown an Outfit from my own garments.
   Joe didn't want weather-based suggestions (18 November), so this answers
   only when asked, and never by the weather. The same garments as an outfit
   I have are that outfit; a retired garment is never suggested.

### CHT-012 — Speak instead of typing

**As** Joe, **I want** a microphone in Chat on my phone, **so that** I can
say it. It also shows whether speaking suits me before the watch is built.
Priority: Should · Status: built (`speech.test.ts`, `SpeechTest.kt`, `chat.spec.ts`; Joe tries it on his phone)

Acceptance criteria
1. Given the Android app, when I press the microphone and speak, then my words
   appear in the box as I say them, after anything typed, to send or
   correct. It stops when I pause, when I press it again, or when I type.
2. Given a browser, or an app before 0.3.0, that can't do this, then there is
   no microphone; a browser that can has one too.
3. Given I speak, then LifeOS never has the sound: the device's own
   recogniser gives it the words, and it listens only while Chat is open and
   the app is on the screen.

### CHT-013 — It knows what I have open

**As** Joe, **I want** Chat to know the Item I have open, **so that** "make
it a bit spicier" needs no name.
Priority: Must · Status: built (`chat.test.ts`, `chat-faults.test.ts`, `chat.spec.ts`, database tests `chat_test`)

Acceptance criteria
1. Given an Item open on its page or in its popup, when I open Chat, then its
   name is over where I type, and "this" and "it" mean that Item.
2. Given a Recipe open, when I ask for it spicier, quicker or without
   something, then a new Variation is made as a Draft, from the Variation I
   was looking at, whole, with a line in its notes saying what changed.
   It is made at once, with Undo; the original is never changed.
3. Given its card, when I tap it, then the Recipe opens on that Variation.
4. Given I press × by its name, then Chat isn't told of it.
5. Given an Item's popup, then a Chat button in it opens Chat over it, and
   using Chat doesn't close it; on a computer the popup moves aside.
6. Given nothing said yet, then what is offered to say suits a Recipe that is
   open; on a phone these wrap rather than run off the page.

### CHT-014 — Dates that are right today

**As** Joe, **I want** fixtures and other dates from the web to be right as
they stand now, **so that** I can trust what is on my Calendar.
Priority: Must · Status: built (`fixtures.test.ts`, `chat.test.ts`, `chat.spec.ts`)

Acceptance criteria
1. Given I ask for a team's matches, then they come from a live list of every
   competition, league, cup and European, soonest first; "the next 5" is the
   next five whatever the competition. Postponed ones are left out.
2. Given football and my being in the UK's time, then each is checked against
   the BBC's list as well.
3. Given the two differ, then I'm told what the BBC says, in amber, and that
   match is unticked; "yes" leaves it out.
4. Given any other date from the web, then it is looked for in the other pages
   found and in pages from the last month; where one gives another day, it is
   shown and unticked in the same way.
5. Given a match, then its day and time are copied by the app, never written
   out by the AI; with no kick-off time set, it is all day.
6. Given a live list can't be had (a team or sport it doesn't have), then the
   web is searched, by 4.
7. Given nothing could be looked up, then nothing is added without my OK.

## Non-goals

- Making new **Types**, Settings changes, invitations or Household changes.
- Acting unasked: Chat only answers me.
- A list of past conversations.
- Keeping what it added in step with the web.
- Finance: Joe will probably never build it.
