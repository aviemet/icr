---
name: Copy/paste shift UX
overview: Copy/paste would duplicate one live shift onto another day or time on the same client or household calendar, save immediately, then open the new shift. The open choice is how the scheduler copies and picks the paste slot.
todos:
  - id: pick-interface
    content: Confirm Option A (popover Copy + click slot to paste) or choose B/C
    status: pending
  - id: implement-after-choice
    content: Implement the chosen copy/paste interface on client and household schedules
    status: pending
isProject: false
---

# Copy/paste shift: interface options

## What the job is

A scheduler copies one existing shift and pastes it onto another day or time on the **same** client or household calendar. Paste **saves immediately**. After a successful save, the new shift's popover can open so they can check or tweak it.

That matches how shifts work today: create and edit already live on the client and household schedule popovers. The employee schedule is view-only for create. Weekly templates already stamp a whole pattern onto empty weeks; this feature is the one-off "same shift, another day" path.

## What already exists

- Click a shift: [`EventPopoverContent`](app/frontend/domains/Clients/EventPopoverContent/index.tsx) shows details plus Edit and Delete.
- Click an empty slot: [`EventCalendarPopover`](app/frontend/domains/Clients/schedule/NewEventCalendarPopover/index.tsx) opens a blank New Shift form (8-hour default). Month/week-strip clicks give a **day**; week/day clicks give a **clock time**.
- Save path: `POST /api/calendar_events`. Copy should create a **new** event through that same path so overlap, finalized periods, requirements, gap/overtime alerts, timesheet attach, and the combine-abutting offer still run.
- There is no drag, resize, keyboard clipboard, or live-shift Duplicate today. Month events have an unused right-click hook; week/day events do not.

## Shared paste rules (any interface)

These stay the same whichever chrome we pick:

- Copy the shift's assignee, clients, service type, notes, and **duration**. Overnight stays one shift with its real next-day end.
- **Month / week-strip paste:** keep the original clock times, move them onto the clicked day.
- **Week / day paste:** start at the clicked slot, keep duration.
- Household paste keeps the copied member set.
- Copy is allowed from a shift in a finalized period; paste into a finalized period is blocked, same as create.
- Overtime still needs the existing explanation modal. Gap alerts still warn and allow save.
- Employee overlap, unmet requirements, and other hard blocks fail the save and show the error. The copied shift stays on the clipboard so they can try another slot.
- After save: invalidate the schedule query, offer combine if abutting, then open the new shift popover.

```mermaid
flowchart LR
  copyShift[Copy shift] --> pasteMode[Paste mode]
  pasteMode --> clickSlot[Click day or slot]
  clickSlot --> alerts[Gap or overtime preview]
  alerts --> saveShift[POST calendar event]
  saveShift --> newPopover[Open new shift popover]
  saveShift --> failStay[Error: stay in paste mode]
```

## Interface options

### Option A: Popover Copy, then click a slot (recommended)

1. Open a shift. A **Copy** icon sits next to Edit and Delete.
2. The calendar enters paste mode. A banner names the copied shift, e.g. "Pasting Maria, 8:00 AM-4:00 PM. Click a day or time. Esc to cancel."
3. Empty-slot click **pastes and saves** instead of opening the blank New Shift form.
4. On success, the new shift's popover opens.

Why it fits: copy lives where Edit/Delete already live, and paste reuses the click-a-slot gesture schedulers already use. Month vs week time rules map onto the existing click payloads.

Cost: empty-slot click must branch on paste mode. Paste mode needs a visible banner and Esc cancel.

### Option B: Copy, then "Paste here" on the slot popover

Same Copy action as A. Clicking a slot still opens a popover, but in paste mode that popover is **Paste Shift** (summary + Paste) instead of the blank form. Paste saves, then the new shift popover opens.

Why someone might want it: paste is an explicit confirm, closer to today's "click slot, then Save."

Cost: an extra click on every paste. You asked for immediate save, so this is slower than A unless we treat the first slot click as the save.

### Option C: Duplicate onto... in the shift popover

No clipboard and no paste mode. The shift popover gets **Duplicate**, which opens a small date (and on week/day, time) picker. Confirm saves the copy.

Why it fits: works even if the destination day is off-screen; no mode to forget.

Cost: it is a form, not paste. Schedulers cannot scan the calendar and click the hole they want. Month view still needs a date; week view still needs a time.

### Option D: Right-click Copy / Paste

Right-click a shift to Copy. Right-click an empty slot to Paste and save.

Cost: month has a context-menu hook; week/day do not. Right-click is easy to miss, and empty-slot right-click is unused today. Weak as the only path; reasonable later as a shortcut on top of A.

### Option E: Keyboard Ctrl+C / Ctrl+V

Select a shift, Ctrl+C, click or move to a slot, Ctrl+V.

Cost: the calendar has no selection model beyond the popover, and agenda rows are not clickable. This is a power-user layer after a visible Copy/Paste path exists.

## Recommendation

Ship **Option A** on the client and household schedules.

- Copy from the shift popover (discoverable, same place as Edit/Delete).
- Paste by clicking the destination day or slot (same gesture as create).
- Immediate save, then open the new shift popover.
- Keep the copied shift until Esc or a successful paste, so a failed overlap does not force a recopy.

Option C is the fallback if you want zero calendar modes. Options D and E can wait until A is in daily use.

## Surfaces in scope

- Client schedule: [`app/frontend/pages/Clients/Schedule/index.tsx`](app/frontend/pages/Clients/Schedule/index.tsx)
- Household schedule: [`app/frontend/pages/Households/Schedule/index.tsx`](app/frontend/pages/Households/Schedule/index.tsx)
- Shared popover: [`EventPopoverContent`](app/frontend/domains/Clients/EventPopoverContent/index.tsx)
- Write path: existing `POST /api/calendar_events` plus schedule-alert preview

Out of this first cut: employee schedule create, timesheet Add Shift, template pattern calendars, copying a whole day/week, pasting onto a different client.

## If we build A

- Hold the copied shift in schedule-page state (id plus the fields needed to POST).
- Add Copy on shift popovers when the user can create events.
- Intercept background click while paste mode is on; compute start/end from the view rules above.
- Reuse alert preview, overtime explanation, create mutation, combine offer, and query invalidation.
- Specs for the product invariants: copied payload fields, month vs week time mapping, overnight duration, paste blocked in a finalized period, overlap failure leaves the clipboard, successful paste creates a new event id.
