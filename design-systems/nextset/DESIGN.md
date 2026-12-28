# NextSet

> Category: Health & Fitness

## Visual theme and atmosphere

A training log you open with one thumb between sets. Calm slate surfaces, big condensed numbers, one spark of energy orange. It should feel athletic and private: no streak pressure, no celebration animations, no marketing voice.

**Signature:** the *set bar*, a row of equal segments that fills as the week's gym days are done.

## Color

Tokens live in `tokens.css`. Components use token names, never raw values.

| Token | Role |
|---|---|
| `--bg`, `--surface`, `--surface-warm` | Page, card, sunken track or hover |
| `--fg`, `--fg-2`, `--muted` | Primary, secondary and supporting text |
| `--border`, `--control` | Card edges; control outlines (3:1) |
| `--accent` | The logo and the one main action. **At most 2 uses on any screen** |
| `--success`, `--danger`, `--warn` | State only, always with an icon or words |

- Selection is neutral: an inverted `--fg` fill with a tick. It never uses the accent.
- Links are underlined `--fg`. The current tab is shown by weight, fill and a bar, not colour.
- Light and dark follow the device. Every text pair is at least 4.5:1.

## Typography

- **Display:** Barlow Condensed 600, for page titles, card titles and big numbers.
- **Body:** Barlow at three weights: 400 read, 500 emphasise, 600 announce. No 700.
- **Scale:** 12, 14, 16, 20, 24, 30, 36, 48 px, as `--text-xs` to `--text-4xl`.
- **Tracking:** display `-0.01em`; labels and buttons `0.02em`; capitals `0.08em`.
- Numbers that line up use tabular figures. Lines of prose stop at 65 characters.

## Spacing and layout

- 4px grid. Cards pad 16px on phones and 20px above.
- Radius: 8 small, 12 controls, 16 cards, pill for bars.
- Content is at most 72rem wide. Navigation is a bottom bar below 768px, a rail to 1023px, a sidebar from 1024px.

## Components

| Component | Class | Notes |
|---|---|---|
| Card | `card` | One subject each; hairline ring, no shadow |
| Card label | `eyebrow` | Small capitals in `--muted` |
| Page title | `page-title` | One per page |
| Primary button | `btn-primary` | One per screen |
| Button | `btn` | Everything else; `btn-danger` for removal |
| Chip | `chip` | Toggle with `aria-pressed`; tick when on |
| Segmented control | `segmented` | One of a few options |
| Field | `field` | Visible label above, error below |
| Link | `link` | Underlined, at least 44px tall |
| Set bar | `set-bar` | Weekly progress |
| Empty state | `EmptyState` | Title, one sentence, one action |

Targets are at least 44px. Every control has hover, pressed, focus and disabled states. `components.html` shows them all.

## Depth and elevation

Three levels only: flat, ring (cards) and raised (day sheet, toast).

## Motion and interaction

150ms for press and hover, 200ms for the sheet, with `--ease-standard`. Motion confirms a change and never decorates. Reduced-motion turns it off. Anything that removes or replaces data offers Undo.

## States

Every screen has loading (skeleton shaped like the page, with a note after 15 seconds), empty, error (what happened and what to do, keeping input), filled and long-content states.

## Voice and brand

- Short, plain and specific: "Save workout", "Log a workout", "Recovery day. Rest up."
- Name the thing: "Deleted · 28 Dec 2026", not "Success".
- A missed day is stated, never scolded.

## Responsive behaviour

Design for 360px first. No sideways scrolling up to 200% text. The day editor is a bottom sheet, then a centred dialog, then a side panel.

## Anti-patterns

- A second accent, gradients or glow.
- Emoji or text characters as icons.
- Cards with a coloured left border.
- Weight 700, or capitals without tracking.
- Raw hex, arbitrary sizes or Tailwind's default palette in components.

## Agent prompt guide

Read `tokens.css`, then reuse the classes above. Do not add tokens or colours without updating this file and the tests in `tests/design-system.test.ts`.
