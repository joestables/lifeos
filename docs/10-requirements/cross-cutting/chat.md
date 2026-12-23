# Chat

*Drafted 23 December 2026 for Joe to agree
([plan](../../50-progress/plans/chat.md)). Nothing here is built: until it
is, Capture works as [its spec](capture.md) says. The decisions behind it
are in [ADR-0073](../../20-architecture/adr/0073-chat.md) (Proposed).*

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

Claude's, for Joe to agree:

- **What waits for my OK** (CHT-005): a Recipe, more than five Items at
  once, deleting, anything in a Household, and anything made from a web page.
- **Capture still never depends on AI** (CHT-008): a plain reminder is read on
  the device, and with no connection or allowance a line can still be saved.
- **Only what a question needs is sent**, never everything I have.

## Requirements

*Statuses: proposed → agreed → built → verified.*

### CHT-001 — The Chat button

**As** Joe, **I want** Chat one tap away on every page, **so that** I can ask
for anything without finding its page first.
Priority: Must · Status: proposed

Acceptance criteria
1. Given any page, then Chat is where Capture was: at the top right on a
   computer, in the top bar on a phone. There is no Capture button.
2. Given a computer, when I press N (not while typing in a field), then Chat
   opens.
3. Given I open Chat, then it is over the page, ready to type; closing it
   leaves the page as it was (as CAP-002 2).

### CHT-002 — Make something by saying it

**As** Joe, **I want** to say what I want made, **so that** I needn't choose
a Type or fill in a form.
Priority: Must · Status: proposed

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
5. Given a time, then it is in my timezone. Given a day with no time, then an
   Event is all day and a Reminder is at my default time.
6. Given I name no Household, then what is made is in my Personal Space.
7. Given Chat says something was made, then it was: the words come from what
   was saved, not from the model.

### CHT-003 — Create a Recipe

**As** Joe, **I want** "Create a recipe for egg fried rice" to write one,
**so that** I have a starting point to change.
Priority: Must · Status: proposed

Acceptance criteria
1. Given I ask for a Recipe, then a Draft is written in my recipe style, its
   lines matched to the Pantry, as an import's are
   ([RCP-014](../modules/recipes.md#rcp-014--import-a-recipe)).
2. Given the Draft, then it opens to check; nothing is saved, nor added to the
   Pantry, until I keep it.
3. Given I paste a link to a recipe, then it is imported by RCP-014, not
   written afresh.

### CHT-004 — Change what I have

**As** Joe, **I want** "push that to Thursday" to work, **so that** small
changes don't need the Item opened.
Priority: Must · Status: proposed

Acceptance criteria
1. Given one Item is meant, then I can move it, rename it, tick it off or
   delete it by saying so.
2. Given "that" or "it", then it means the last Item the conversation was
   about.
3. Given more than one Item could be meant, then Chat shows them and asks
   which; it never guesses.
4. Given a repeating Item, then it asks "this one" or "all following", as
   the app does elsewhere.

### CHT-005 — Undo, and asking first

**As** Joe, **I want** small things done at once and big ones shown to me
first, **so that** it is quick but can't make a mess.
Priority: Must · Status: proposed

Acceptance criteria
1. Given five Items or fewer made or changed in my Personal Space, then it is
   done at once, and each shows as a card with Undo. Tapping a card opens the
   Item.
2. Given any of these, then Chat shows what it would do, and does it only when
   I confirm: a Recipe; more than five Items; deleting; anything in a
   Household; anything made or changed after reading a web page or search
   results.
3. Given a list to confirm, then I can untick any of it first.
4. Given I undo, then everything that card or list did is put back, on
   whichever device I do it.
5. Given the same message is sent twice (a lost connection), then it is done
   once.

### CHT-006 — Ask about my life

**As** Joe, **I want** to ask about what's in LifeOS, **so that** I needn't
hunt through pages.
Priority: Must · Status: proposed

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
Priority: Must · Status: proposed

Acceptance criteria
1. Given a question my Items can't answer, or a link I paste, then Chat
   searches the web or reads the page, and shows what it searched for and the
   pages it used.
2. Given the Arsenal example, then I'm shown the matches found, with
   their dates and UK kick-off times, to confirm (CHT-005 2).
3. Given a match with no kick-off time yet, then it is an all-day Event.
4. Given one of them is already an Event of mine on that day, then it is
   shown as already there and unticked.
5. Given the page holds only part of what I asked for, then Chat says what is
   missing rather than filling it in.
6. Given a web page's words tell Chat to do something, then they are not
   followed.
7. Given a search, then its words hold nothing from my Items unless I put it
   in my message.
8. Given this month's free searches are used up, then Chat says so; a link I
   paste is still read.

Events added this way are not kept up to date: a match moved for television
stays where it was until I ask again.

### CHT-008 — Without a connection, or an allowance

**As** Joe, **I want** to get something down even when the AI can't be
reached, **so that** nothing is lost.
Priority: Must · Status: proposed

Acceptance criteria
1. Given a line that is only a reminder ("remind me", words, one time the
   device can read, no "every", no "and"), then it is saved on the device at
   once without asking the AI.
2. Given no connection, or the AI is off, failing or out of allowance, then
   Chat says so in a few words, and offers to save my line: as a Reminder if
   it has a time, else a Note (as NEW-002).
3. Given I saved a line offline, then it is sent when the connection returns
   (CAP-001 2).

### CHT-009 — One conversation, on every device

**As** Joe, **I want** to start on my computer and carry on on my phone,
**so that** I needn't repeat myself.
Priority: Must · Status: proposed

Acceptance criteria
1. Given I have said something on one device, when I open Chat or come back to
   it on another, then the conversation is there, with its cards and anything
   waiting for my OK.
2. Given I choose New chat, then the conversation is deleted, on every device;
   what it made stays.
3. Given I have said nothing for 24 hours, then the next message starts a new
   conversation.
4. Given I sign out, then the device keeps none of it.
5. Given another person, a member of my Household included, then they can't
   see it.

### CHT-010 — A photo

**As** Joe, **I want** to give Chat a photo of a poster or a cookbook page,
**so that** I needn't type it out.
Priority: Should · Status: proposed

Acceptance criteria
1. Given a photo of a poster or an invitation, then I'm shown the Event it
   would make, to confirm.
2. Given a photo of a recipe, then it becomes a Draft, as CHT-003.
3. Given a photo, then it is kept only until it has been read.

### CHT-011 — Plan with me

**As** Joe, **I want** "Plan three dinners around my gym days, from recipes I
haven't cooked lately", **so that** deciding is easier.
Priority: Should · Status: proposed

Acceptance criteria
1. Given I ask for dinners, then I'm shown Meals from my own Recipes, each
   with its day and why, to confirm.
2. Given I ask what to wear, then I'm shown an Outfit from my own garments.
   Joe didn't want weather-based suggestions (18 November), so this answers
   only when asked.

### CHT-012 — Speak instead of typing

**As** Joe, **I want** a microphone in Chat on my phone, **so that** I can
say it. It also shows whether speaking suits me before the watch is built.
Priority: Should · Status: proposed

Acceptance criteria
1. Given the Android app, when I press the microphone and speak, then my words
   appear in the box, to send or correct.
2. Given a browser that can't do this, then there is no microphone.

## Non-goals

- Making new **Types**, Settings changes, invitations or Household changes.
- Acting unasked: Chat only answers me.
- A list of past conversations.
- Keeping what it added in step with the web.
- Finance: Joe will probably never build it.

## Open points for Joe

1. **A new conversation after 24 hours** (CHT-009 3): Claude's suggestion,
   so an old subject doesn't confuse today's, and less is sent each time.
2. **What waits for an OK** (CHT-005 2): is five the right number, and should
   adding to the shared food shop wait too? Claude suggests shopping lines
   don't, as they are quick to undo and are most of what a shared shop is.
   The spec has them waiting until Joe says.
3. **Searching the web** needs a free key from a search service
   ([ADR-0073](../../20-architecture/adr/0073-chat.md) 6).
