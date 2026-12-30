# NextSet: UI and UX

**Role:** UI/UX Designer · **Status:** Draft v1 · **Date:** 2026-12-28

## 1. Principles

- **Log in seconds.** The app opens on today, ready to tap.
- **One glance.** Week progress and the next workout are visible without scrolling.
- **Thumb-friendly.** On a phone, main actions sit in the lower half; touch targets are at least 44 px.
- **Encouraging.** State missed days plainly, without guilt.
- **Nothing extra.** No onboarding, popups or settings mazes.

## 2. Navigation

Four tabs, placed to suit the screen (see section 3):

**Summary** · **History** · **Trends** · **Body**

## 3. Responsive layouts

Designed for the phone first, then widened. The wireframes in section 4 show the phone view.

| | Phone (below 768 px) | Tablet (768 to 1023 px) | Desktop (1024 px and up) |
|---|---|---|---|
| Navigation | Bottom tab bar | Icon rail on the left | Sidebar with icons and labels |
| Today | One column | Two columns: progress and suggestion, then logging | Same as tablet, centred |
| Calendar | Month fills the width; day opens as a bottom sheet | Larger cells; day opens as a centred dialog | Month beside a day panel that stays open |
| Calendar cells | Date and state symbol | Adds short muscle names | Adds short muscle names |
| Insights | Callouts, chart, suggestion stacked | Callouts side by side above the chart | Chart on the left, callouts and suggestion on the right |
| Body | BMI, form, history stacked | BMI and form beside history | Same as tablet |

- Content stops widening at about 1200 px and stays centred.
- A tablet in landscape that is 1024 px or wider gets the desktop layout.
- Nothing depends on hover. Mouse users get hover highlights; keyboard users get visible focus outlines.

## 4. Screens

### Today

```
┌──────────────────────────────┐
│ Thu, 31 Dec                  │
│ This week  ●●●○   3 of 4     │
│                              │
│ Next up: Back + Legs         │
│ Back: 9 days · Legs: 6 days  │
│                              │
│ What did you train?          │
│ [Chest]  [Back★]  [Biceps]   │
│ [Triceps][Shoulders][Legs★]  │
│ [Abs]    [Cardio]            │
│                              │
│ [        Save workout      ] │
│   Rest day   ·   Skipped     │
├──────────────────────────────┤
│ Today  Calendar  Insights  Body │
└──────────────────────────────┘
```

- Muscles are large toggle chips. Suggested ones carry a ★ but are **not** pre-selected, so nothing is logged by accident.
- **Save workout** is always tappable. With nothing selected it says what to pick.
- After saving, the screen shows a summary with **Edit**, and the suggestion switches to tomorrow.

### Calendar

```
┌──────────────────────────────┐
│  ‹       December 2026     › │
│  Mo  Tu  We  Th  Fr  Sa  Su  │
│       1✓  2✓  3✕  4✓  5–  6– │
│  ...                         │
│ Attended 14 · Missed 6       │
│ ✓ Workout  – Rest  ✕ Missed  │
└──────────────────────────────┘
```

- Each state has a colour **and** a symbol: green ✓ workout, grey – rest, soft red ✕ missed.
- Today has an outline. Future days and days before tracking began are faded and blank.
- Tapping a day opens a bottom sheet with the same chips as Today, plus **Save**, **Rest**, **Skipped** and **Clear**. Closing it with unsaved picks asks first.

### Insights

- Range switch: **30 days** (default) · **90 days** · **All**.
- Horizontal bars, one per muscle, sorted from most to least trained, each with its count.
- Two callouts above the bars: **Most trained** and **Needs love** (least trained).
- The next-workout card repeats here with its reason.

### Body

```
┌──────────────────────────────┐
│ BMI 26.8          Overweight │
│ ──────────▲────              │
│ Lose 5.8 kg to reach         │
│ the healthy range            │
│ Updated 1 Dec                │
│                              │
│ Height [175] cm              │
│ Weight [ 82] kg    [ Save ]  │
│                              │
│ History                      │
│ 1 Dec   82.0 kg   BMI 26.8   │
├──────────────────────────────┤
│ Goals: days/week · target    │
│ weight · BMI limit           │
│ Export · Log out             │
└──────────────────────────────┘
```

- **Goals** card: set the weekly gym days and target weight here. Today links to it, and shows the kilos left to the target.
- A simple scale shows where the BMI falls, with the category written out.
- Small print: "BMI is a rough guide. It can't tell muscle from fat."
- Number fields open the numeric keypad.

### Landing page

The base address, `/`, open to everyone and where logging out returns to. The app's dashboard is at `/summary`, which is also where the home screen icon opens. A headline, the two rings, and two buttons: **Login as primary** (main) and **Login as partner**. Each opens a passphrase screen that accepts only that person's passphrase. It shows no personal data. Someone already signed in as that person goes straight to Summary.

### Partner view

- A "View only" label on every screen; no logging, editing, goals or export.
- **Summary** replaces the logging form with **Today** and **Weight** cards, each with a button to ask for an update.
- **History:** tapping a day shows what was logged and **Ask to update this day**. A circled date has a request waiting.
- The owner sees **Your partner asked** at the top of Summary, with **Open** and **Dismiss**, and a dot on the Summary tab.

## 5. Monthly reminder

- A banner at the top of **Today**: "Time for your monthly check-in" with **Update now** and **Later**.
- **Update now** opens the Body form. **Later** hides it until tomorrow.
- A small dot stays on the Body tab until the entry is made.
- It never blocks logging a workout.

## 6. States

| State | What the user sees |
|---|---|
| First visit | Landing page, passphrase screen, then Today with "Pick what you trained to start your history" |
| No data in Insights | "Log a few workouts to see patterns" |
| No measurement yet | The form, with the reminder banner on Today |
| Loading | Skeleton blocks, not a blank screen |
| Saving | Button shows a spinner and can't be double-tapped |
| Saved | A short message at the bottom. It offers **Undo** when something was replaced or removed |
| Save failed | "Not saved. Retry", keeping the selection |
| All muscles recently trained | "Recovery day. Rest up." |

## 7. Visual style

The NextSet design system is the reference: [DESIGN.md](../design-systems/nextset/DESIGN.md) for the rules, [tokens.css](../design-systems/nextset/tokens.css) for every value, and [components.html](../design-systems/nextset/components.html) for a preview. It is dark only, modelled on the iOS fitness look: a week strip and two activity rings on the summary, and a small ring for each day in History. Screens called Today, Calendar and Insights above are labelled Summary, History and Trends in the app.

`tests/design-system.test.ts` fails if a page or component steps outside it.

## 8. Accessibility

- Colour is never the only signal; calendar states also have an icon.
- Text contrast of at least 4.5:1 and control borders 3:1, checked by `tests/contrast.test.ts`.
- Touch targets of at least 44 px.
- The day sheet keeps keyboard focus inside and returns it on close.
- Form errors appear under their field and the first one is focused.
- Works with 200% text size without sideways scrolling.
- A "Skip to content" link, and labels such as "3 December, missed" for screen readers.
