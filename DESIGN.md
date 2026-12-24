# Shannen's website: "Day into night" design

The page opens light and airy around Shannen's photo and Jordan's handwritten "Shannen",
then turns to night from the big headline down.

## Pictures (in `images/`)
- `shannen.jpg`: her opening photo, shown in black and white. To use a sharper copy, replace this file
  and keep the same name. The current copy is small (from Facebook), so a bigger original looks better.
- `name-ink.png` / `name-cream.png`: Jordan's handwriting (not her signature). Only the big S loop
  may cross the photo, so the "-nen" ending of her name always stays easy to read.
- `your-story-closed.png`: Jordan's drawing of the closed "Your Story" book, top right corner.
- `your-story-open.png`: his drawing of the open book ("Book a Story" | "See your Story"), with the pages
  filled ivory. The book was evened out (mirrored so both sides match) and the words lined up on straight
  baselines, using his original pen strokes. The full-size cut-outs are kept in the project's `shannen-photos/story-book-drawings/`.

## "Your story" book
Clicking the little closed book opens Jordan's drawing of the open book. Each page of the drawing is a link
(`.book__hotspot--left` / `--right` in style.css set where the clickable halves sit). The "Book your story"
buttons skip the drawing and go straight to the left page. A "Back to the book" link returns to the drawing.
Direct links: `#your-story` (the drawing), `#book-a-story`, `#see-your-story`.
- Left page, "Book a story": a booking request form. On Netlify it's sent through
  Netlify Forms (form name `book-your-story`, set the email notification to Shannen's address).
  If the form service isn't there (for example on GitHub Pages), it opens a ready-written email instead.
- Right page, "See your story": a client pastes the private link from Shannen's email (or just the
  code) and goes to her client page. The client page's address is `story.portalUrl` in `content/site.json`.

In the editing dashboard, the book shows open at the bottom of the page so its words can be edited.

## New editable words (content/site.json)
`hero.kicker`, `hero.tagline`, `availability.text` (the "now booking" line; hidden when empty),
`phrases.items`, `testimonials.title` / `testimonials.items` (the band stays hidden until the first one
is added), `contact.bookButton`, and everything under `story`.

## Shan login heart
Jordan's hand-drawn "Shan / Login" heart (`images/login-heart-ink.png`) sits in the top bar next to the book,
at the same height, and links to her dashboard (`login.url` in `content/site.json`, default https://admin.shannenlee.ca/).
From Dec 26, 2026 (Pacific) it blends into the page and only appears when pointed at or tabbed to; on a phone she
taps the same spot. The start time is the `data-hide-from` attribute on the heart in index.html.
Cream/filled versions are in the project's `shannen-photos/login-heart/`.

## Photo colour
`images/shannen.jpg` is now a softened, warm colour version (no black-and-white filter), from the edit Jordan sent (neckline covered). The untouched crop is
saved as `shannen-photos/shannen-hero-crop-original.jpg`.
