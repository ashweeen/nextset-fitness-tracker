# NextSet

> Category: Health & Fitness

## Visual theme and atmosphere

Modelled on the iOS fitness experience: a true black screen, grouped grey cards, large bold titles and vivid rings that show progress at a glance. It borrows the patterns, not Apple's name, logo or artwork.

**Signature:** *rings*. Outer pink for showing up, inner lime for muscle groups trained. The same pair appears large on the summary and small on every day.

## Color

Dark only. Tokens live in `tokens.css`; components use token names, never raw values.

| Token | Role |
|---|---|
| `--bg` | Page: true black |
| `--surface`, `--surface-warm` | Card; buttons, fields and tracks inside a card |
| `--fg`, `--muted` | Primary and supporting text |
| `--accent` | Tint: selection, current tab, links, main button |
| `--ring-days`, `--ring-muscles` | The two rings and their numbers |
| `--data` | Chart bars |
| `--success`, `--danger`, `--warn` | State, always with an icon or words |

Every text pair is at least 4.5:1.

## Typography

- The system font (San Francisco on Apple devices), with Inter elsewhere. Numbers use the rounded face where available.
- Weights: 400 read, 500 emphasise, 600 controls, 700 titles and numbers.
- Scale: 12, 14, 17, 20, 22, 28, 34, 48 px, as `--text-xs` to `--text-4xl`.
- Large titles sit left, with a small capitals date above on the summary.

## Spacing and layout

- 4px grid. Cards pad 16px on phones and 20px above, separated by tone, not borders.
- Radius: 10 small, 14 tiles, 20 cards, pill for buttons.
- Content is at most 64rem wide. Navigation is a frosted bottom bar below 768px, a rail to 1023px, a sidebar from 1024px.

## Components

| Component | Where | Notes |
|---|---|---|
| Card | `card` | Grouped grey panel |
| Page header | `PageHeader` | Large title, optional date |
| Rings | `Rings`, `DayRing` | Always with numbers or a text label |
| Activity card | `ActivityCard` | Rings plus this week's numbers |
| Week strip | `WeekStrip` | Monday to Sunday |
| Muscle tile | `chip` + `MuscleIcon` | Toggle with `aria-pressed`; tick when on |
| Buttons | `btn-primary`, `btn` | Filled pills; `btn-danger` for removal |
| Segmented control | `segmented` | iOS style |
| Field | `field` | Label above, error below |
| Empty state | `EmptyState` | Title, sentence, one action |

Targets are at least 44px. `components.html` shows the basics.

## Depth and elevation

Cards are flat. Only the day sheet and toast are raised.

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

- A third ring, or a ring for something that has no goal.
- Outlined cards or buttons.
- Emoji or text characters as icons.
- Apple's logo, product names or artwork.
- Raw hex, arbitrary sizes or Tailwind's default palette in components.

## Agent prompt guide

Read `tokens.css`, then reuse the classes above. Do not add tokens or colours without updating this file and the tests in `tests/design-system.test.ts`.
