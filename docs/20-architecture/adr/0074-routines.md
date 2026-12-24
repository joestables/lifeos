# ADR-0074: Routines

**Status:** Provisionally agreed · 2026-12-24 (Joe agreed the spec; how a run
acts as its person, 1 and 2, is Claude's)

Extends [ADR-0073](0073-chat.md).

## Context

Joe wants to make routines by saying so in Chat, as "check the Arsenal
fixtures daily and update my calendar if there are any changes"
([spec](../../10-requirements/cross-cutting/routines.md)). Everything Chat
does until now is done as the person signed in, by their own token, so
row-level security decides what it sees. A Routine runs with no one there.

## Decision

1. **A run signs in as its person.** For each Routine due, the `ai` function
   asks Supabase Auth for a sign-in link for its person, which sends no email,
   uses it itself at once, checks that the session is that person's, and signs
   it out when the run ends. Everything the run reads and writes is by that
   session, under row-level security, as when they use the app. Tried on
   24 December with a throwaway account, since deleted: it saw itself alone.
2. **The service role only claims and finishes** (`core.claim_routines`,
   `core.finish_routine`): whose Routine is due, how it went, what to tell
   them. It never touches Items. Nobody signed in can call either.
3. **`pg_cron` looks each minute** and calls the function only when one is
   due, with a secret kept in Vault (`routine_secret`), as the calendar and
   notifications do. A claimed Routine is due again in an hour, so one whose
   run died is tried again.
4. **What it may do by itself is a list** kept on the Routine (`make`,
   `change`, `done`, `shop`), and the card's words are worked out from that
   list, not written by the AI. The app's code checks each write against it.
   Deleting is never on it; a Household's Items (but for its food shop, when
   `shop` is) and dates in doubt always wait, in Chat, for an OK. 25 changes a
   run at most.
5. **Fixtures need no AI.** A Routine about a team's matches is code alone:
   the live list of ADR-0073 13, the BBC beside it. It remembers which Event
   is which match by the list's own id, so a match put off for weeks is still
   followed; an Event I moved or deleted is left alone from then on. A list
   that can't be read, or that the BBC differs from, moves nothing. New matches
   are added alone only when my own message says to add: the model asked for
   it unasked when first tried.
6. **Any other** is one turn of Chat with the Routine's words, told it is alone.
   With nothing worth telling it says so, and I'm not told.
7. **Notifications** go through the same queue (`core.alert_deliveries`, kind
   `routine`, its words in `payload`), shown on Android in the digest's channel,
   and open Chat (`/today?chat=open`).
8. **Limits**: ten each; a repeat rule, so daily at most; three claimed a
   minute; no Chat messages used. A failure is tried again in an hour, that
   day, three times running at most, then at its usual time, and is told once.

## Options not taken

- **The service role doing the work**, filtered by person in our own code: one
  forgotten filter would show one person another's Items.
- **Signing a token ourselves** with the project's key: the key could sign in
  as anyone for ever, and would have to be kept where the function reads it.
- **Keeping each person's own sign-in** for later: a long-lived credential at
  rest, broken by their signing out.

## Consequences

- The function's secret key can sign in as a person. It already could: the
  key is Supabase's own, in the function's environment, and never leaves it.
- A person's list of sessions gains one for each run, ended with it.
