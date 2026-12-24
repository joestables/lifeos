# LifeOS on my watch

*Drafted 24 December 2026 for Joe to agree
([plan](../../50-progress/plans/chat.md), step 11; how it would be built,
[ADR-0075](../../20-architecture/adr/0075-the-watch-app.md), Proposed).
Nothing here is built.*

A small app on Joe's Pixel Watch 4 for one thing: say something to
[Chat](chat.md) and see that it was done, without taking out my phone.

## Decisions

Joe's, 23 December:

- A Pixel Watch 4, without LTE.
- After Chat.

Claude's, for Joe to agree:

- **It is Chat, by voice.** The same Chat, the same conversation, the same
  rules on what is done at once and what waits.
- **Sent as I finish speaking.** Reading and correcting words on a watch is
  slower than Undo, and Undo is there.
- **Anything long goes to my phone**, where it already waits in the same
  conversation.

## Requirements

*Statuses: proposed → agreed → built → verified. What can't be tested without
a watch is verified by Joe on his.*

### WCH-001 — One tap, then speak

**As** Joe, **I want** to start speaking with one tap, **so that** it is
quicker than my phone.
Priority: Must · Status: proposed

Acceptance criteria
1. Given LifeOS on my watch face (a complication), a tile or the app list, when
   I tap it, then it is listening.
2. Given I stop speaking, then my words show and are sent, and I'm shown that
   it is thinking.
3. Given nothing was heard, then it says so, with Try again.
4. Given I speak, then LifeOS never has the sound: the watch's own recogniser
   gives it the words, as on my phone (CHT-012).

### WCH-002 — See what was done

**As** Joe, **I want** the answer at a glance, **so that** I can drop my wrist.
Priority: Must · Status: proposed

Acceptance criteria
1. Given something was made or changed, then I'm shown each thing with its day
   and time, with a tick and a short buzz.
2. Given that, then Undo is there and works as Chat's does (CHT-005 4).
3. Given a question ("what's on today?"), then the answer is one or two short
   sentences, and the Items it is about, the first five.
4. Given an answer, then Speak again is there, and "it" still means what we
   talked about.

### WCH-003 — What waits for my OK

**As** Joe, **I want** to say yes on my watch when it is simple, **so that** I
needn't finish on my phone.
Priority: Must · Status: proposed

Acceptance criteria
1. Given up to three things wait, then I'm shown them, with Add (or Delete, in
   red) and Cancel.
2. Given more than three, then I'm shown how many and the first three, with
   Add all, On my phone and Cancel. To choose among them is for the phone.
3. Given any whose date is in doubt (CHT-014), then those aren't in Add all,
   and it says how many were left for my phone.
4. Given a recipe, a Routine to start or an outfit, then it says it is waiting
   in Chat on my phone.

### WCH-004 — With and without my phone

**As** Joe, **I want** it to work wherever my watch has a connection, **so
that** I needn't think about it.
Priority: Must · Status: proposed

Acceptance criteria
1. Given my phone is near, or my watch is on Wi-Fi it knows, then it works, my
   phone locked or not.
2. Given neither, when I speak and the watch can still make words of it, then
   they are kept, it says "Will send when connected", and they are sent then,
   with a notification of what was done.
3. Given that, then "tomorrow" means the day after I said it, not the day
   after it was sent.
4. Given the watch can't make words without a connection, then it says "No
   connection" at once rather than after I've spoken.

### WCH-005 — Signed in by my phone

**As** Joe, **I want** my watch signed in without typing, **so that** setting
it up takes a moment.
Priority: Must · Status: proposed

Acceptance criteria
1. Given LifeOS on both, when I open it on the watch with my phone near, then
   my phone's LifeOS asks "Let your watch use LifeOS?", and one tap does it.
2. Given Settings, then my watch is listed there and can be removed; removed,
   it can do nothing more, at once.
3. Given I sign out of LifeOS on my phone, then the watch is signed out too.
4. Given my watch is lost, then what is on it can't sign in as me anywhere
   else, change my account, or be used once I remove it.

### WCH-006 — Installed and kept up to date

**As** Joe, **I want** to know how it gets on my watch, **so that** updates
aren't a chore.
Priority: Must · Status: proposed

Acceptance criteria
1. Given the steps in the [runbook](../../40-operations/runbook.md), then I
   can install it myself in a few minutes.
2. Given a change to what Chat understands or does, then the watch has it
   without an update: it only listens, sends and shows.
3. Given the watch app itself has a new version, then it says so.

### WCH-007 — Looks like LifeOS

Priority: Must · Status: proposed

Acceptance criteria
1. Given the watch app, then it uses the design system's colours, icons and
   words on black, sized for a round screen, and the crown scrolls it.
2. Given Android's larger text on the watch, then nothing is cut off.

## Non-goals

- Typing on the watch.
- The rest of LifeOS on the watch: lists to browse, workouts, Cooking.
- "Hey Google, tell LifeOS…": Google doesn't offer this to watch apps in the UK.
- Watches other than Wear OS ones, or a watch used with an iPhone.

## Open points for Joe

1. **How it is installed.** Android won't install a watch app from a download
   on the watch, as your phone does.
   - **From your computer, over Wi-Fi: free.** You turn on a developer setting
     on the watch and run a few commands I give you, again for each new
     version of the watch app. Most changes won't need one (WCH-006 2).
   - **Through Google Play, privately**: a developer account, $25 once, with
     your identity checked. It then installs and updates by itself.
   - Claude suggests your computer first, and Play only if that is a nuisance.
2. **Sent at once when you stop speaking**, or shown first with Send? Claude
   suggests at once.
3. **Silent, with a buzz**, or answers read aloud too? Claude suggests silent.
