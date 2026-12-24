# ADR-0075: The watch app

**Status:** Provisionally agreed · 2026-12-24 (Joe agreed it with the
[spec](../../10-requirements/cross-cutting/watch.md))

Extends [ADR-0061](0061-the-android-app.md),
[ADR-0073](0073-chat.md) and [ADR-0074](0074-routines.md).

## Context

Joe wants to speak to Chat from a Pixel Watch 4 without LTE. The phone's app is
the live site in a web view, which a watch can't show, and his sign-in is
inside that web view.

What the documentation says, read 24 December:

- Google advises a watch app to
  [reach the network itself](https://developer.android.com/training/wearables/data/overview)
  rather than through the phone's app. The
  [Data Layer](https://developer.android.com/training/wearables/data/overview)
  between the two needs both signed with the same key.
- The watch's own recogniser is
  [called as an activity](https://developer.android.com/training/wearables/user-input/voice)
  and answers with words. Voice Actions for apps aren't offered outside China.
- Without Play, an app is installed
  [with `adb` over Wi-Fi](https://developer.android.com/training/wearables/get-started/debug-wifi).
  Android's
  [developer verification](https://developer.android.com/developer-verification/guides/faq),
  worldwide in 2027, leaves `adb` alone.

## Decision

1. **A second, small Kotlin app** in `android/wear`, Compose for Wear OS, with
   the phone app's id and signing key, built by the same workflow and attached
   to its own release.
2. **It listens, sends and shows, and nothing else.** All that Chat understands
   and does stays in the `ai` function, so it seldom needs a new version.
3. **It calls the `ai` function itself**, over whatever connection the watch
   has: the phone's by Bluetooth, or Wi-Fi. The phone's app needn't be open.
4. **It is a device with a secret of its own**, not a copy of the sign-in: the
   pattern of the phone's Reminders and widget
   ([ADR-0063](0063-notifications-on-the-android-app.md)). The phone's LifeOS,
   signed in, makes the secret once Joe says yes there, and hands it over by
   the Data Layer. The database keeps only its hash.
5. **A turn from the watch runs as a Routine's does** (ADR-0074 1): the function
   checks the secret, signs in as its person for that turn alone, under
   row-level security, and signs out. The secret is good for `chat` and
   `chat.confirm` only, and is refused once the watch is removed, or its person
   signs out on the phone.
6. **The function is told it is a watch**: answers of a sentence or two; cards
   as they are, the watch choosing what of them to show. Allowance and
   conversation are Chat's.
7. **Kept words carry when they were said**, and the function reads dates from
   then, for up to a day. The message's id makes sending twice harmless, as now.

## To find out first, on Joe's watch

A trial app (`android/wear`, "LifeOS trial", an id of its own so the real one
can sit beside it), with nothing of his in it, before any of this is built:

- that it installs over Wi-Fi from his computer;
- how well, and how fast, the watch hears him, and whether it does so with no
  connection (WCH-004 2 or 4);
- that it reaches the internet through a locked phone, and how long that takes.

## Options not taken

- **The phone's app doing the work**, the watch only passing words: nothing
  would work away from the phone, and the web view would have to be woken.
- **Copying the sign-in to the watch**: it can do anything as him, and the two
  copies would end each other's as they renew.
- **A tile or notification reply alone**, with no app: neither can listen.

## Consequences

- A lost watch could speak to Chat as him until it is removed. A watch locks
  itself when taken off, if a PIN is set; the setup says to set one.
- Another thing to build and check that a cloud session can't run: like the
  phone's, its screens are seen first on the watch itself.
