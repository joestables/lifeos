# ADR-0076: The Android app in Chrome

**Status:** Proposed · 2026-12-25 (a trial first, asked for by Joe; nothing
in the real app changes until he has tried it)

Would amend [ADR-0061](0061-the-android-app.md) (how the app shows LifeOS),
[ADR-0062](0062-signing-in-on-the-android-app.md) (signing in) and how the page
reaches the phone in [ADR-0063](0063-notifications-on-the-android-app.md) and
[ADR-0064](0064-the-today-widget.md).

## Context

Joe, 25 December: LifeOS is fast on his computer, in the phone's browser and as
the installed web app; only the Android app feels slow. All four show the same
site. What was found:

- **Not LifeOS's own code.** The same page measured as the web and as the app
  (Chrome at a quarter speed, a stand-in for the phone's side, three runs each):
  ticking a Task 435 ms and 496 ms of work, opening Home 1.8 s and 1.9 s. The
  difference is mostly the Today widget's data.
- **What differs is the web view.** It is Chrome's engine, but
  [runs its GPU and network services inside the app](https://chromium.googlesource.com/chromium/src/+/HEAD/android_webview/docs/architecture.md),
  and draws as one of the app's own views.
- **Probably not the refresh rate**: from Android 15 the web view asks for the
  high one itself.

This is by elimination: a cloud session has no phone to measure on.

[Stage 7's plan](../../50-progress/plans/stage-7.md#what-the-feasibility-talk-found) turned a Trusted
Web Activity down, for "no shared storage for widgets and no alarms". Since
then both have come to rest on the app's own native code: the phone fetches its
Alerts from `device-alerts` and the widget's day from `device-plan` by itself,
and the page only hands over what changed a moment ago. A page in Chrome can
[send the app messages](https://developer.chrome.com/docs/android/post-message-twa)
(from Chrome 115), which could carry that.

## Proposal

1. **Chrome shows LifeOS**, full screen, opened by the app as a Trusted Web
   Activity: the same as the installed web app, and as fast.
2. **What is native stays**: the widget, Alerts, Alarms, FCM, the share sheet.
3. **The page and the app talk by messages** instead of Capacitor's bridge,
   behind `src/native/` as now, so the web is still unchanged.

## To find out first, on Joe's phone

A trial app (`android/chrome`, an id of its own so it sits beside the real one;
[installing it](../../40-operations/runbook.md#the-trial-in-chrome)), with two
icons:

- **LifeOS in Chrome** opens LifeOS: is it as fast as the installed web app, and
  full screen, with no address bar?
- **LifeOS link test** opens `/link-test.html`: does the link come up, how fast
  is it, does it carry a widget's day, is the app known by the site's own
  address, does it still work after the phone has been put away for a while, and
  does the app keep what it was given?

## Other options

- **Keep the web view and draw less in it**: the last blurs and large shadows
  gone in the app, the APK shrunk, less sent to the widget. Quicker, but nothing
  shows it would be felt.
- **A native rewrite**: throws away the code and the one design system.

## Consequences, if agreed

- The app needs Chrome on the phone, and shares its sign-in: signing out in one
  signs out of the other, and ADR-0062's way round is no longer needed.
- The link is rebuilt for turning notifications on, the widget's instant
  changes, Cooking timers, Alarms' permission and signing out; the microphone,
  Back and keeping the screen on become Chrome's own.
- Web Push must stay off inside the app, or a notification would come twice.
- The site's `assetlinks.json` also says the app may speak as the site.
- If the trial isn't faster, or the link isn't sound, this is dropped, and the
  trial, its page and its line in `assetlinks.json` go.
