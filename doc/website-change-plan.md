# Website change plan (from the Ben chat, 26 Nov 2026)

Source: `doc/ChatExport_Ben.zip`. Mockups quoted below are Ben's Photoshop/screen-recording references in that export. I could not play the four `.mov` files here (no ffmpeg), so the animation details come from the chat text and still frames only. Watch those before building step 4.

## What was decided

| Topic | Decision | Chat |
|---|---|---|
| Direction | Keep building the Vercel site, not the Hostinger WordPress theme. Ben finds it more mobile friendly. | 406276–406279 |
| Primary view | Mobile first. Tweak desktop after mobile is done. | 406413–406415 |
| What matters most | Polished transitions and micro-interactions. Layout can be simple. | 406281, 406285–286 |
| Surfaces | Add paper/print texture or images to the flat colours. Folding/opening animation is optional; a simple expand is enough to launch. | 406422 |
| Side tab | A slide-in banner from the side for extra info. Qing suggests it becomes "Book a table!", with Contact as its own tab. | 406282, 406311 |
| Mascot | Bird whose eye follows the pointer. Ben wants the same idea on the cafe and store parts. | 406299–406304 |

## Where the site is now

- `index.html` is a rail layout: a hero plus three panels (Games, About, Contact) that expand sideways on desktop and stack as accordions on mobile. The panel text links out to `games/`, `about/`, `contact/`. A fourth link, Services, sits in the hidden hamburger.
- Gap: `main.css` hides `.site-nav` below 1024px on every subpage (about, services, contact, games). Phone visitors there have only the logo link and no way to reach other pages. Step 1 fixes this.

## Plan

### 1. Housekeeping (small, do first)
- Stop subpages being dead ends on mobile: either restore `.site-nav` there or add a "Back to home" link.

### 2. Folder-tab navigation (the main build)
- Tapping a tab opens its section full screen. Once a section is open, all the tabs move to the top, since Ben said mixed top/bottom placement may confuse people.
- Files: `index.html`, `home.css`, `home.js`. Keep `inert`, `aria-expanded` and the Escape key working as they do now.

### 3. Header and side tab
- Header becomes a pill: circular "g" mark plus 3 icons (placeholders in Ben's mock), and a search or close button on the right.
- Side tab: restyle "Ask for a pick" as a red ticket-edge tab on the left edge that slides out an info drawer. Label "Book a table" or "Contact us" (see questions). The existing `<dialog>` can become the drawer.
- Bookings and payments are out of the agreed scope. The drawer links to Ben's external booking tool or a mailto and does not take bookings itself.

### 4. Transitions and micro-interactions
- Tab to section: tabs slide up to the top and the content expands. Fall back to a plain crossfade under `prefers-reduced-motion`.
- Shared motion tokens in CSS (duration/easing) so every transition feels related.
- Optional later: the folder-open animation, or Ben's "front folders move forward and fade, back folders move up and expand" variant. Not for launch.

### 5. Mascot and eye tracking
- Needs bird artwork from Ben or a simple SVG drawn from the logo's eye.
- Pupil follows `pointermove` on desktop. Mobile has no hover, so follow the last touch and ease back to centre.
- Speech bubble ("Need help?") opens the side drawer.

### 6. Texture and brand
- Print-style texture on tab and card colours (subtle paper grain via a small tiled image or SVG filter).
- Colours: Ben's mockups use a mint green, a mid green and a pale-yellow card that are not in `main.css`. Add tokens only after Ben confirms them against `design/brand-guide.html`.

### 7. Routing
- Recommend hash routing (`#cafe`, `#about`) for the open section, so back-button and shared links work without server rewrites and `file://` still works.
- Real paths like `/cafe` need rewrites, break the "relative paths only" rule, and would give separate pages only if each had its own HTML file. Revisit if per-section SEO matters (see step 8).

### 8. SEO, content and launch
- Per-section SEO: with one page the meta title/description are shared. Update `document.title` on tab change, and write good copy for the home description. Real per-page SEO needs separate HTML files.

## Open questions for Ben

1. Side tab label: "Book a table", "Contact us", or contextual per section? Where do bookings go (SimplyBook.me, Calendly, mailto)?
2. Are the mint green, mid green and pale yellow in the mockups final brand colours?
3. Does he want a search button on a static site? There's nothing to search yet.
4. Final copy, sitemap and the Photoshop landing mock he said he'd send, plus photos and bird artwork.

## Scope check

The agreed quote covered 5 static, mobile-friendly pages with basic SEO. Folder tabs, side drawer, tracking mascot and texture work are extra design and animation effort that wasn't priced in. Qing told Ben it isn't weird to ask. Worth deciding whether those items are in, or a later phase, before building step 5 and 6.
