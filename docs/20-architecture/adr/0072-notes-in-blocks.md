# ADR-0072: Notes in blocks, without Thoughts and Lists

**Amended:** 2026-12-23 by [ADR-0073](0073-chat.md) (decision 2: Chat has
taken Capture's place).

**Status:** Provisionally agreed · 2026-12-13 (from Joe's brief and his
choice of option A on the [Notes canvas](https://claude.ai/artifact/FfGCpxwMrPPWhhFXDqvFp6);
agreed by Joe the same day: "yes, agreed — start building")

Supersedes [ADR-0027](0027-quick-capture.md) and
[ADR-0037](0037-thoughts.md). Amends [ADR-0046](0046-note-bodies.md) (what
a Note's body holds), [ADR-0069](0069-lists-and-recipes-tabs.md) 4–5 (the
List Type), [ADR-0065](0065-reminders-alerts-and-the-day.md) 11–12
(Capture's Thoughts, Notes' Thoughts tab) and
[ADR-0028](0028-capture-from-outside-the-app.md) (what comes in from
outside).

## Context

Joe doesn't use Thoughts or Lists, and Capture is to become an AI chat,
with no "capture a thought". None is open: 35 Thoughts ticked off, and 8
Thoughts and Lists deleted. He wants Notes one page, searched, filtered by
Label and sorted, and writing a Note to feel like Notion: bold, italic and
underline on a phone too, headings, lists, checklists, dividers, photos,
links by their title, and blocks he adds and moves. Of the two editors
drawn, he chose A: a block holds any mix of these, and Add a block adds
an empty one.

## Decision

1. **Thought and List are no longer Types.** Their rows are deleted for
   good, with their Labels, marks, links, Alerts and history;
   `core.list_lines` and its four functions are dropped, as is the
   trigger that took Alerts off a Thought; the ontology, the type lookup
   and the generated data model lose both. Only Notes have Labels. Not
   deprecated first ([ADR-0036](0036-changing-the-model-over-time.md)'s rule for
   removing a Type): none is open, Joe asked for them to go for good, and
   nothing reads them once the app stops. The Android Today widget's
   Thought case is left, dead, until its next native release.
2. **Capture**, until its AI rebuild, makes a Reminder from a line with a
   time, as now, and a **Note** from one without, titled with the line
   ([capture](../../10-requirements/cross-cutting/capture.md)).
3. **A Note's body stays Markdown** (ADR-0046), so search, other Modules
   and an export still read it, with these added:
   - **Blocks** are separated by a line holding `<!-- block -->`; a body
     without one is one block. Search reads past it.
   - **Underline** is `++…++` (as markdown-it's); **headings** `#`
     (Heading) and `##` (Small heading); a **divider** `---`.
   - **A photo** is `![](photo:<attachment id>)` on a line of its own,
     the app showing the stored picture in its place.
   - **A link** is `[its page's title](address)`, on a line of its own
     drawn as a card.
   A round-trip test keeps the editor from changing what it was given.
4. **TipTap edits it**, still loaded only when a Note opens: a block is a
   node of its own holding the rest, dragged by its grip; the format bar
   and the computer's selection bar drive the same commands.
5. **Photos are `core.attachments` of a new kind, `image`**, many to a
   Note, in the private `photos` bucket at `{note id}/{attachment id}.webp`
   and read as the Note is (made WebP on the device, at most 2 MB, as a
   Recipe's photo, ADR-0052), through `core.add_image` and
   `core.remove_image`. Added offline, a photo is held on the device and
   sent when there is a connection, as a garment's is. Removed from the
   body, a photo's row and file go when the Note is closed.
6. **A link's title is found once, when pasted,** by the guarded fetch
   that reads a Recipe's page (`link-preview`, asked for no picture:
   its `og:title` or `<title>`; no model is asked and nothing is counted),
   and written into the Markdown; never fetched again.

## Consequences

- The Today widget, Search, Settings → Labels and Recently deleted lose
  their Thought and List cases; Notes' Thoughts and Lists tabs, `/lists`
  and the List's page go.
- A packing or DIY list is a Note with a checklist; nothing is shared from
  Notes until a Shareable Type is wanted again.
- A Note, its photos included, is kept offline as before; only a link's
  title waits for a connection (without one, the address stays).
- The Note editor's chunk grows (drag and drop, underline, headings,
  images); the rest of the app is unchanged.
- Rejected: storing blocks as the editor's JSON (search and exports would
  each have to convert it); every line a block, option B (busier, and not
  what Joe described); keeping Thoughts until Capture's rebuild (Joe uses
  neither).
