# Plan: Chat

**Outcome:** Capture is replaced everywhere by Chat: I say what I want, and
LifeOS makes it, changes it, finds it or looks it up. Later, I can say it to
my watch.

**State:** started 23 December 2026, at Joe's asking. The
[spec](../../10-requirements/cross-cutting/chat.md) and
[ADR-0073](../../20-architecture/adr/0073-chat.md) were agreed by Joe
the same day. Step 3's design is on `/design-chat` and the
[Chat canvas](https://claude.ai/artifact/WvYx6NkqpWPwDKbm2GjT2N) (private to
Joe), and Joe chose A with the sparkles. Steps 4 to 7 are
built, and 9 and 10 (photos, planning, the microphone); Joe is using it. The
watch's spec (step 11) is agreed, and its trial app (step 12) is his to try.

## Steps

Steps marked **Joe** need Joe's go-ahead or action before Claude does them.

| # | Step | State | Produces |
|---|---|---|---|
| 1 | **Joe** — the spec (CHT-001–013); ADR-0073 | Agreed 23 December. **Done** | Spec, ADR |
| 2 | **Joe** — a free Tavily key as an Edge Function secret, and the free limits AI Studio shows for the project | The key is in, and searches (23 December). The limits are still to be read | [Integration setup](../../40-operations/integration-setup.md) |
| 3 | **Joe** — design: the Chat button and its icon; the conversation on a computer and a phone; cards with Undo; a list to confirm; asking which; searching; no connection. Drawn 23 December on the [Chat canvas](https://claude.ai/artifact/WvYx6NkqpWPwDKbm2GjT2N): on a computer, A a panel the height of the window or B a window only as tall as it needs, both over the page's right; a sheet on a phone; three icons. Joe chose A with the sparkles, the starting pills to wrap on a phone. **Done** | [Design system](../../30-design/README.md) |
| 4 | The conversation and the turn: `core.chat_messages`, Chat's allowance, the `chat` task, its functions to read, make and change, the checks, Undo; the example messages run against the real model | Built 23 December (#128): migration `chat`; `chat.ts` in the `ai` function; 18 examples asked of the real model | Built 23 December (#128): migration `chat`; `chat.ts` in the `ai` function; 18 examples asked of the real model |
| 5 | Chat in the app in Capture's place (CHT-001, 002, 004–006, 008, 009); the privacy page; Capture's spec superseded and its parts removed | Built 23 December (#128), with the Item open (CHT-013), asked for by Joe the same day | Built 23 December (#128), with the Item open (CHT-013), asked for by Joe the same day |
| 6 | Recipes written from a request (CHT-003) | Built 23 December (#128): a new one as a draft to check; a change as a new Draft Variation | Built 23 December (#128): a new one as a draft to check; a change as a new Draft Variation |
| 7 | The web: search and reading pages (CHT-007) | Built 23 December (#128) | Built 23 December (#128) |
| 8 | **Joe** — uses it daily; what he trips over is fixed | Under way. 24 December (#129): a meal idea made a recipe; fixtures came from an old announcement (CHT-003 4, CHT-014). The same day (#133), all of Chat was read through for faults before he tries the watch | Specs, code |
| 8a | **Joe** — Routines: something Chat does again and again, made and listed by saying so (Joe, 24 December) | [Spec](../../10-requirements/cross-cutting/routines.md) agreed 24 December, and built: [ADR-0074](../../20-architecture/adr/0074-routines.md). The migration is applied and the function deployed. To do: Joe's own Routine made | Spec, ADR, migration, code |
| 9 | Photos (CHT-010) and planning (CHT-011) | Built 24 December (#130) | Code |
| 10 | The microphone in the Android app (CHT-012), with its next release | Built 24 December (#131), released in 0.3.0. To do: Joe tries it on his phone | Native code |
| 11 | **Joe** — the watch: its spec and decisions | [Spec](../../10-requirements/cross-cutting/watch.md) (WCH-001–007) and [ADR-0075](../../20-architecture/adr/0075-the-watch-app.md) agreed 24 December. **Done** | Spec, ADR |
| 12 | **Joe** — a trial app on his watch: installing it, how well it hears, reaching the internet by the phone | Built 24 December (#132). To do: Joe [installs and tries it](../../40-operations/runbook.md#the-watchs-trial) | [What to find out](../../20-architecture/adr/0075-the-watch-app.md) |
| 13 | **Joe** — the watch's design, then its building | | Design, native code |

## Joe's answers (23 December)

1. Gemini can see his Items. Finance probably never arrives.
2. Small things save at once, with Undo.
3. The current conversation only, carried across devices.
4. For any person; go ahead whatever Google's free-tier terms say.
5. A Pixel Watch 4, without LTE.
6. ADR-0054 can change.
7. He wants the AI to search the web ("Find me all the Arsenal games in the
   2026–2027 season and add them as Events").
8. The watch comes after Chat.
9. On a computer Chat isn't the whole screen: a container over the right-hand
   side, easy to close and open again.
10. The spec's open points: a new conversation after 24 hours, yes; what waits
    for his OK, fine, so shopping lines don't wait, as Claude suggested; a
    search key, yes, as search is important.

## Joe's answers to the design (23 December)

1. The panel, with the sparkles; a new chat's pills ran off the page on a
   phone, so they wrap.
2. Chat should know the Item that is open: with a Recipe open, "make it a bit
   spicier" or "reduce the prep time" makes a new Variation (CHT-013).

## The watch

Its notes are now its [spec](../../10-requirements/cross-cutting/watch.md) and
[ADR-0075](../../20-architecture/adr/0075-the-watch-app.md).

## The test of 23 December

An Edge Function, `ai-probe`, tested what LifeOS's Gemini key may do; the
results are in ADR-0073. It has since asked Chat's examples of the real model
([runbook](../../40-operations/runbook.md#chat)), and answers 410 Gone when
not in use.
