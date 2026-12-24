# Notes

*Stage 2; redesigned in the Deep look's step 8 (Joe, 13 December), when
Thoughts and Lists stopped being Types
([ADR-0072](../../20-architecture/adr/0072-notes-in-blocks.md)). The
decisions come first; the requirements, drafted at the start of Stage 2
and rewritten on 13 December, are at the end.*

**In one line:** my Notes, one page of them, written in blocks as in
Notion ([ADR-0026](../../20-architecture/adr/0026-navigation-drawer.md),
[ADR-0072](../../20-architecture/adr/0072-notes-in-blocks.md)).

## Decisions

- **A Note is just a note**: a title and a body of blocks, kept here. It
  has no *idea* status, and nothing else lives on the page: there are no
  Thoughts or Lists (ADR-0072; Joe: "I don't use these", and Capture was
  to become an AI chat).
- **Notes are Personal only**; something to share becomes a Shareable
  Type.
- **Labels filter the page** from a dropdown, any of several; a Note's
  own title is its heading. Only Notes have Labels
  ([ADR-0014](../../20-architecture/adr/0014-reference-data-and-labels.md),
  Provisionally agreed).
- **Notes are pinned**, not starred: pinned Notes come first, whatever the
  sort, in the one grid, with no headings between.
- **Notes are yellow**; the page takes that colour, and a Note has no
  colour of its own
  ([ADR-0043](../../20-architecture/adr/0043-colour-by-type.md),
  Provisionally agreed).
- **A Note's body is blocks** (Joe chose option A on the [Notes
  canvas](https://claude.ai/artifact/FfGCpxwMrPPWhhFXDqvFp6), 13
  December): a new Note is one block; Add a block adds an empty one under
  the last; a block holds any mix of text, two sizes of heading, bulleted,
  numbered and check lists, photos, dividers and links; blocks are moved
  by dragging. The body stays Markdown
  ([ADR-0046](../../20-architecture/adr/0046-note-bodies.md), amended by
  ADR-0072).
- A Note can be converted into any other Capturable Type but a Reminder,
  which is a title only (RMD-006).

## What the page shows

"Notes", then one toolbar: a **SearchField** ("Search notes"), **Labels**
(a dropdown of my Labels, each ticked or not, and Clear), **Sort**
(Edited, Created, Title) and **New note**, the page's main action, after
Sort on a computer (on a phone its Fab, as every page's). No tabs.

Then my Notes as NoteCards in a masonry: pinned ones first, then the
rest, in the chosen sort. A card shows its first photo, its title, the
start of its body as it reads (headings, lists, checklists, links by their
title, dividers, bold, italic and underline) and its Labels. A pinned
card's pin is at its top right, in yellow: pressing it unpins the Note.
On a computer an unpinned card shows a quiet pin there while hovered,
which pins it. The rest of the card opens the Note: a popup over the
page on a computer, a page of its own on a phone
([ITM-001](../cross-cutting/items.md#itm-001--open-an-item)).

## Writing a Note

Its title, then its blocks, then Add a block; its Labels at its foot. A
block is a soft well; on a computer, hovering it shows its grip at its
left; on a phone, the block being written shows it on its top right
edge. Dragging the grip
moves the block; pressing it opens Move up, Move down and Delete block.

**The format bar**, while writing: above the keyboard on a phone, at the
popup's foot on a computer. Bold, italic, underline; heading (none →
Heading → Small heading); bulleted list, numbered list, checklist; photo;
divider. On a computer selected text also shows a small bar of bold,
italic, underline, link and heading, and the usual keys work (Ctrl/⌘+B,
I, U), as do Markdown's as you type ("# ", "## ", "- ", "1. ", "[ ] ",
"---").

**A photo** comes from the camera or the phone's photos, or on a computer
a file, pasted or dropped; it fills its block's width, its height its
own. **A link** pasted shows its page's title, not its address: on a
line of its own as a card of the title and the site, in a sentence as
linked words.

## Requirements

*Stage 2, rewritten 13 December (ADR-0072) and agreed by Joe the same
day. Statuses: proposed → agreed → built → verified.*

### NTE-001 — Write a Note

**As** Joe, **I want** to write a note and find it again, **so that** what
I want to keep has a home.
Priority: Must · Status: built

Acceptance criteria
1. Given the Notes page, when I start a new Note and type a title and a
   body, then it is kept as I type, with nothing to save, offline too
   (a link's title aside: NTE-013).
2. Given a Note, when I open it again, then I see what I wrote, as I
   wrote it, and can change it.
3. Given a Note with no title, then its first line stands in for one.
4. Given a new Note, then its body is one empty block, ready to type in.

### NTE-002 — Labels on Notes

**As** Joe, **I want** to label Notes and see only some Labels' Notes,
**so that** I can find a Note among many.
Priority: Must · Status: built

Acceptance criteria
1. Given a Note, when I give it a Label, then I can pick one I already have
   or make a new one; a Note can have several.
2. Given Notes labelled Home and Recipes, when I tick Home in Labels,
   then only Notes labelled Home show, until I untick it or Clear;
   ticking Recipes too shows Notes with either. Labels then names how
   many are ticked.

### NTE-003 — Pin a Note

**As** Joe, **I want** to pin the Notes I use most, **so that** they are at
the top.
Priority: Should · Status: built

Acceptance criteria
1. Given a pinned Note, then it shows before every unpinned Note, in the
   same grid with no heading between, whatever the sort, search or
   Labels.
2. Given a pinned Note's card, then its pin is at its top right; when I
   press it, the Note is unpinned and joins the rest, and the Note doesn't
   open.
3. Given an unpinned Note's card on a computer, when I hover it, then a
   pin shows there; pressing it pins the Note. On a phone a Note is pinned
   from its own page.

### NTE-004 — Formatting

**As** Joe, **I want** bold, italic, underline, headings, lists and
checklists in a Note, on my phone too, **so that** a note can be more than
a paragraph, easily.
Priority: Must · Status: built

Acceptance criteria
1. Given I am writing a Note on a phone or a computer, then the format bar
   makes the selected text, or what I type next, bold, italic or
   underlined, and the line a heading, small heading, bulleted, numbered
   or check list, in one press each; pressing it again undoes it.
2. Given a computer, then the keys and Markdown's shortcuts do the same
   (Ctrl/⌘+B, I, U; "# ", "## ", "- ", "1. ", "[ ] ", "---"), and
   selecting text shows the small bar.
3. Given a checklist in a Note, when I tick a line, then the Note keeps it
   ticked, struck through.
4. Given a Note, then its card on the page shows it formatted, as it
   reads.

### NTE-009 — Search Notes

**As** Joe, **I want** to search my Notes, **so that** I find one by
something in it.
Priority: Must · Status: built

Acceptance criteria
1. Given the Notes page, when I type in its search, then only Notes whose
   title or text has every word I typed show, as I type, offline too,
   pinned ones still first.
2. Given a search and Labels ticked, then both narrow the page.
3. Given nothing matches, then the page says "No notes match".

### NTE-010 — Sort Notes

**As** Joe, **I want** to sort my Notes by when I changed or made them or
by name, **so that** the one I want is near the top.
Priority: Should · Status: built

Acceptance criteria
1. Given the Notes page, then Sort offers Edited (newest first, the
   default), Created (newest first) and Title (A–Z); choosing the active
   one again reverses it.
2. Given a sort, then it holds within the pinned Notes and within the
   rest, and is kept in the page's address.

### NTE-011 — Blocks

**As** Joe, **I want** to write a Note in blocks I can add and move,
**so that** a note is easy to shape, as in Notion.
Priority: Must · Status: built

Acceptance criteria
1. Given a Note, when I press Add a block, then an empty block is added
   under the last, and I am typing in it.
2. Given a block, then it holds any mix of text, headings, lists,
   checklists, photos, dividers and links, and Enter makes a new line in
   the same block.
3. Given a Note of several blocks, when I drag a block's grip above or
   below another (on a computer, shown while I hover it; on a phone, on
   the block I am writing, on its top right edge), then it moves there
   and stays there.
4. Given a block's grip pressed, then Move up, Move down and Delete block
   are offered; deleting a block with something in it can be undone at
   once.

### NTE-012 — Photos in a Note

**As** Joe, **I want** to put photos in a Note, **so that** what I keep
can be a picture too.
Priority: Must · Status: built

Acceptance criteria
1. Given I am writing a Note, when I press Photo in the format bar, then
   on a phone I take one or choose from my photos, on a computer choose a
   file; on a computer I can also paste or drop one. It goes where I am
   typing, its block's width.
2. Given a photo, then it is made small on the device (WebP, as a
   Recipe's) and shows at once; without a connection it is kept on the
   device and sent when there is one, as a garment's photo is.
3. Given a photo in a Note, when I select it and press Delete, then it
   goes from the Note, and its file when I close the Note.
4. Given a Note with photos, then its card shows its first one above its
   title.

### NTE-013 — Links by their title

**As** Joe, **I want** a link I paste to show what it is, **so that** I
don't read an address.
Priority: Should · Status: built

Acceptance criteria
1. Given I paste a web address into a Note, then it shows as its page's
   title, found once by the guarded fetch that reads a Recipe's page (no
   model is asked, nothing is counted); on a line of its own as a card of
   the title and the site, in a sentence as linked words.
2. Given the title can't be found (no connection, or the page gives
   none), then the address stays as its text.
3. Given a link, when I press it on a computer, then the small bar lets
   me open, change or remove it; on a phone pressing it opens the page.

Non-goals: a colour per Note; an *idea* state; sharing a Note; quotes,
code and tables; files other than photos; a block in two columns;
Thoughts and Lists (gone, ADR-0072).
