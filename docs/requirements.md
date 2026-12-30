# NextSet: Product Requirements

**Role:** Product Owner · **Status:** Agreed v1 · **Date:** 2026-12-28

## 1. Vision

A very simple personal web app that answers five questions:

1. Did I show up, and how often?
2. Which muscles have I been training?
3. Which do I train the most and the least?
4. What should I train next?
5. Am I at a healthy weight for my height?

**Users:** one person who logs (the owner), and optionally their partner, who can look and ask for updates.

**Owner:** Used mostly on a phone, right before or after the gym, and also on a tablet and a desktop.

## 2. Out of scope

- Calories, diet, water or sleep tracking
- Exercises, sets, reps and weights lifted
- Sign-up, more than the two roles above, or social features
- Email, SMS or push notifications (reminders are in-app only)
- Wearable or health-app integrations
- Offline logging

## 3. Definitions

| Term | Meaning |
|---|---|
| Workout day | A day I went to the gym. It has at least one muscle group, or cardio. |
| Rest day | A day I planned not to go. It is not held against me. |
| Missed day | A day I should have gone and didn't. Either marked by me, or a past day left blank. |
| Tracking start | The earliest logged day. Blank days before it are not counted as missed. |
| Muscle groups | Chest, Back, Biceps, Triceps, Shoulders, Legs, Abs |
| Week | Monday to Sunday |

## 4. Requirements

Priority: **M** = must have (v1), **S** = should have (v1 if easy), **C** = could have (later).

### Logging and calendar

| ID | P | Requirement | Acceptance criteria |
|---|---|---|---|
| R1 | M | Log a workout | I pick one or more muscle groups and/or cardio for a date and save. |
| R2 | M | Mark a rest or missed day | One tap each. |
| R3 | M | Edit or clear any past day | A forgotten day can be filled in later. |
| R4 | M | Monthly calendar | Workout, rest and missed days look clearly different. I can move between months. |
| R5 | M | See muscles per day | Tapping a date shows what I trained. |
| R6 | M | Automatic missed days | A blank past day after the tracking start shows as missed. Today is never missed until it is over. Future days cannot be logged. |

### Goal and attendance

| ID | P | Requirement | Acceptance criteria |
|---|---|---|---|
| R7 | M | Weekly goal | I set and change, inside the app, a target of 1 to 7 gym days per week (default 4). |
| R8 | M | Progress | I see "3 of 4 this week". |
| R9 | M | Attendance summary | Days attended and days missed for the month shown, plus the all-time total attended. |
| R10 | C | Streak | Consecutive weeks in which I met the goal. |

### Insights and next workout

| ID | P | Requirement | Acceptance criteria |
|---|---|---|---|
| R11 | M | Training frequency | Number of days each muscle was trained, for the last 30 days, last 90 days or all time. |
| R12 | M | Most and least trained | Both are called out. Ties list every tied muscle. |
| R13 | M | Next workout suggestion | Suggests 2 muscle groups and says why ("Back: not trained in 9 days"). |

**Suggestion rule (R13):**

1. The target date is today, or tomorrow if anything is already logged today.
2. Exclude muscles trained on the target date or the day before it.
3. Rank the rest by longest time since last trained. Never trained ranks first.
4. Break ties by fewest sessions in the last 30 days, then by the order in section 3.
5. Suggest the top 2. If none are left, suggest a rest day.

### Height, weight and BMI

| ID | P | Requirement | Acceptance criteria |
|---|---|---|---|
| R14 | M | Record height and weight | Entered in cm and kg with today's date. Height is pre-filled from the last entry. |
| R15 | M | Monthly in-app reminder | A banner appears when there is no entry yet, or the last one is a month or more old. It can be dismissed for the day. |
| R16 | M | BMI | BMI = weight (kg) ÷ height (m)², shown to one decimal with its category. |
| R17 | M | Gain or lose | Shows the kilos needed to reach the healthy range, or says I am in it. |
| R18 | S | History | Past entries are listed and can be edited or deleted. |
| R19 | M | Target weight | I set, change or remove, inside the app, a target weight. The app shows the kilos left to gain or lose to reach it. |

**BMI rule (R16, R17):** the healthy range is 18.5 up to, but not including, 25.

| BMI | Category | Message |
|---|---|---|
| Below 18.5 | Underweight | Gain `18.5 × h² − weight` kg |
| 18.5 to below 25 | Healthy | You're in the healthy range |
| 25 to below 30 | Overweight | Lose `weight − 24.9 × h²` kg |
| 30 and above | Obese | Lose `weight − 24.9 × h²` kg |

Kilos are rounded up to one decimal. Example: 175 cm and 82 kg gives BMI 26.8, so lose 5.8 kg.

BMI cannot tell muscle from fat, so the app says it is a rough guide. Some guidelines use a lower upper limit (23) for people of Asian descent, so the upper limit is a setting.

### Partner access

| ID | P | Requirement | Acceptance criteria |
|---|---|---|---|
| R20 | M | View only | My partner signs in with their own passphrase and sees every screen, but cannot change, export or delete my data. |
| R21 | M | Ask for a day | They can ask me to update today or any past day, and withdraw the request. |
| R22 | M | Ask for a weigh-in | They can ask me to log my weight. |
| R23 | M | See the request | Requests show on my Summary, open the right day or form, and can be dismissed. |

A day request clears when that day is saved after it was asked. A weigh-in request clears when a check-in dated no more than 6 days before the request, or later, is saved. Requests are in-app only.

### App-wide

| ID | P | Requirement | Acceptance criteria |
|---|---|---|---|
| N1 | M | Private | Only I can change data, and only I and my partner can read it, each with a separate passphrase. I stay signed in on my devices. |
| N2 | M | Durable | Data survives clearing the browser or changing phones, and is the same on phone and laptop. |
| N3 | M | Free | Runs on free tiers only. |
| N4 | M | Responsive | Every screen works on phone, tablet and desktop, in portrait and landscape, from 360 px wide, with no sideways scrolling. Layouts use the extra space rather than stretching the phone view. All features work with touch, mouse and keyboard. |
| N5 | M | Fast | Logging a workout takes under 15 seconds from opening the app. |
| N6 | S | Installable | Can be added to the phone's home screen. |
| N7 | S | Backup | I can export all data as a JSON file. |

## 5. Success criteria

- I log every gym visit for a month without finding it a chore.
- One glance tells me my week's progress and what to train next.

## 6. Confirmed decisions (2026-12-28)

1. Data is stored in a free cloud database behind a passphrase.
2. A blank past day counts as missed.
3. Both the weekly gym-day goal and a target weight can be set from within the app.
4. The muscle groups are Chest, Back, Biceps, Triceps, Shoulders, Legs and Abs.
5. No fixed training split; the suggestion follows the rule in R13.
6. Cardio counts as showing up but not as a muscle.
7. The healthy BMI upper limit is 25, changeable to 23. Units are metric.
