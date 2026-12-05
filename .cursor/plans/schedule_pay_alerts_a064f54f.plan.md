---
name: Schedule pay alerts
overview: Add configurable drive-gap and overtime scheduling alerts with a shared email notification path, required facilitator explanation, and admin bell items for unacknowledged overtime. v1 uses gap thresholds only (no geocoding).
todos:
  - id: notifications-infra
    content: Build shared Notifications delivery helpers + mailer defaults; ScheduleMailer uses them; wire Notifications settings toggles
    status: completed
  - id: settings
    content: Add Setting fields + Calendar Scheduling Alerts page + Notifications toggles
    status: completed
  - id: gap-service
    content: Implement Shifts::ConsecutiveGap against single-interval shifts
    status: completed
  - id: ot-service
    content: Implement Shifts::OvertimeImpact via Hours::Engine + synthetic collector
    status: completed
  - id: notices
    content: Add ShiftSchedulingNotice model (with OT acknowledge), gate, preview API, email deliver
    status: completed
  - id: bell-alerts
    content: Alerts::Sources::SchedulingOvertime for admins + acknowledge action from bell/href target
    status: completed
  - id: ui
    content: Wire EventForm and AddShiftForm preview + explanation modal; template apply explanation
    status: completed
  - id: specs-verify
    content: Add invariant specs; yarn fix during work; yarn verify at plan completion; update project-goals checkboxes
    status: in_progress
isProject: false
---

# Schedule gap and overtime alerts

## Product decisions (locked)

- **Drive time v1:** configurable gap threshold between consecutive shifts for the same attendant. No geocoding or routing yet.
- **Enforcement:** when an enabled alert fires, the form warns, requires a short explanation, saves the shift with that explanation, and emails directors. No async pre-approval gate.
- **Shifts are single records** (recurring shifts removed). Gap and OT checks operate on `Shift` + `Calendar::Event` intervals directly.
- **Email:** introduce a small shared notifications delivery layer (the app only has ad-hoc mailers today). Schedule alerts are the first consumer.
- **In-app bell:** unacknowledged overtime scheduling notices appear in the sidebar/topbar alerts bell for admins until acknowledged.

## Architecture

```mermaid
flowchart TD
  form[EventForm / AddShiftForm]
  preview[POST schedule_alerts preview]
  save[POST/PATCH calendar_events]
  gap[Shifts::ConsecutiveGap]
  ot[Shifts::OvertimeImpact]
  gate[Shifts::SchedulingNotices::Gate]
  notice[shift_scheduling_notices]
  deliver[Notifications::Deliver]
  mail[ScheduleMailer to directors]
  bell[Alerts::Sources::SchedulingOvertime]
  ack[POST acknowledge notice]

  form --> preview
  preview --> gap
  preview --> ot
  form -->|explanation + payload| save
  save --> gate
  gate --> gap
  gate --> ot
  gate -->|alerts present and explanation blank| reject[422]
  gate -->|ok| notice
  notice --> deliver
  deliver --> mail
  notice --> bell
  bell -->|admin clicks / acknowledge| ack
```

## Email notification infrastructure

Today: [`ApplicationMailer`](app/mailers/application_mailer.rb) still uses a placeholder `from@example.com`; only [`PayrollMailer`](app/mailers/payroll_mailer.rb) and [`AuthMailer`](app/mailers/auth_mailer.rb) exist. There is no shared recipient or deliver helper.

Add a thin layer used by schedule alerts (payroll reminders can keep calling their mailer directly; optionally route them through the helper later):

- **`Notifications::Deliver`** — given a mailer message and recipients, skips blank emails, enqueues `deliver_later`, returns who was queued.
- **`Notifications::Recipients`** — `directors` via [`Employees::DirectorRoster`](app/services/employees/director_roster.rb) (users with email); `admins` via users with `:admin` role.
- **Mailer defaults** — `ApplicationMailer` `from` / `default_url_options` driven by company settings (company name + a configurable or env-based from address already used elsewhere if present; otherwise `noreply@` + host).
- **`ScheduleMailer#scheduling_alert`** — attendant, shift window, alert kinds, facilitator explanation, link to client schedule / shift context.
- Settings toggle `notifications_schedule_alerts` on [`NotificationsForm`](app/frontend/domains/Settings/Notifications/Form.tsx).

## Settings

Add singleton fields on [`app/models/setting.rb`](app/models/setting.rb) and a new Calendar settings subpage **Scheduling Alerts** (nav sibling of Display / Service Types):

- `schedule_gap_alerts_enabled` (default `false`) — back-to-back gap warnings
- `schedule_gap_alert_minutes` (default `120`) — alert when gap between consecutive assigned shifts is under this many minutes
- `schedule_overtime_alerts_enabled` (default `false`) — OT/DT impact warnings
- `notifications_schedule_alerts` (default `true`) — email directors when a shift is saved with a scheduling notice

Thresholds/enable flags live on Calendar > Scheduling Alerts (dedicated controller if that keeps the display page clean). Email toggle lives on Notifications.

## Domain services

### `Shifts::ConsecutiveGap`

- Input: employee_id, starts_at, ends_at, optional exclude shift/event id.
- Load neighboring assigned shifts via `Employee#schedule_events_between` / shift events ordered by `starts_at` (single-interval rows).
- For previous and next neighbor, compute gap minutes.
- If a neighbor exists and gap is `>= 0` and `< Setting.schedule_gap_alert_minutes`, return a warning payload (neighbor times, client names if available, gap minutes).
- Abutting (`gap == 0`) warns when alerts are enabled. Hard overlap stays owned by [`Shifts::Overlap`](app/services/shifts/overlap.rb).

### `Shifts::OvertimeImpact`

- Reuse [`Payroll::Hours::Engine`](app/services/payroll/hours/engine.rb) with an injectable collector (same pattern as [`Payroll::IhssToggleRefresh`](app/services/payroll/ihss_toggle_refresh.rb)).
- Collector yields existing workweek intervals **plus** a synthetic `Payroll::WorkInterval` for the draft/edited shift.
- Resolve covering `PayPeriod` from draft `starts_at`; report OT/DT increase versus the run without the draft.
- Skip when employee blank or OT alerts disabled.

### `Shifts::SchedulingNotices`

- Orchestrate both checks: `{ alerts: [{ kind: "gap"|"overtime", ... }], requires_explanation: bool }`.
- **Gate** on create/update: enabled alert + blank `scheduling_explanation` -> refuse save.
- On successful save with alerts: upsert `ShiftSchedulingNotice`, enqueue director email via `Notifications::Deliver` when the notifications toggle is on.
- OT-kind notices start **unacknowledged** (`acknowledged_at` nil).

## Persistence

New table `shift_scheduling_notices`:

- `shift_id` (unique), `kinds` (string array: `gap`, `overtime`), `explanation` (text, required)
- `gap_minutes` (nullable int), `overtime_hours` / `double_time_hours` (nullable decimals)
- `created_by_id` (user who scheduled)
- `acknowledged_at`, `acknowledged_by_id` (admin ack for OT bell; null until acknowledged)
- paper_trail on the notice
- Strong params: permit `scheduling_explanation` on calendar event create/update (and template apply)

## In-app alerts bell (admins)

Extend the existing derived-alert pattern ([`Alerts::Collector`](app/services/alerts/collector.rb) / [`Alerts::Sources::TwoFactor`](app/services/alerts/sources/two_factor.rb)):

- New source `Alerts::Sources::SchedulingOvertime`:
  - Audience: users with `:admin` (site admins).
  - Rows: `ShiftSchedulingNotice` where `kinds` includes `overtime` and `acknowledged_at` is nil.
  - Each becomes an `Alerts::Alert` (`severity: "warning"`, message with attendant + period/window, `href` to a review target such as the client schedule or employee timesheet for that shift).
  - Stable `key` per notice id so the bell list stays unique.
- **Acknowledge:** `POST` (or `PATCH`) endpoint authorized for admins that stamps `acknowledged_at` / `acknowledged_by_id`. Prefer acknowledging when the admin opens the review target (controller/action that loads the notice context) **and** expose an explicit acknowledge so the bell can clear without requiring a full schedule visit if the href lands on a page that stamps on view.
- Gap-only notices do **not** enter the bell (email + facilitator explanation only). OT notices do.
- Frontend: existing [`AlertsBell`](app/frontend/features/Alerts/AlertsBell.tsx) already renders shared `alerts` props; no new chrome unless acknowledge needs an inline dismiss control (prefer href-stamp so the current Link-based [`AlertItem`](app/frontend/features/Alerts/AlertItem.tsx) stays enough).

## API / UI

1. **Preview:** `POST /api/schedule_alerts` with draft shift attrs.
2. **Save path:** [`Api::CalendarEventsController`](app/controllers/api/calendar_events_controller.rb) accepts `scheduling_explanation`, runs the gate with nested shift attrs.
3. **UI:** [`EventForm`](app/frontend/domains/Clients/schedule/EventForm/index.tsx) and [`AddShiftForm`](app/frontend/domains/TimeSheets/AddShiftForm/index.tsx) — preview on submit; modal with alerts + required explanation; resubmit.
4. **Template apply:** [`ShiftTemplateApplicator`](app/services/shift_template_applicator.rb) accepts one `scheduling_explanation` covering every alerting entry in the batch.
5. **Acknowledge:** admin-only route wired to the notice review href.

## Specs (invariants)

- Gap: under-threshold and abutting warn; above-threshold quiet; open shifts skipped; exclude self on edit.
- OT impact: draft that pushes weekly/daily OT reports increase; Engine policies/exemptions respected.
- Gate: enabled + alert + blank explanation -> reject; with explanation -> notice row + mailer enqueued; disabled setting -> no gate.
- `Notifications::Deliver` skips blank emails; respects `notifications_schedule_alerts`.
- Bell source: admin sees unacknowledged OT notices; non-admin does not; after acknowledge, notice leaves the collector result.
- Settings persistence + Notifications toggle.
- Frontend: explanation modal when preview returns `requires_explanation`.

## Out of scope (follow-on)

- Geocoding, lat/lng columns, routing API / estimated drive minutes vs gap.
- Async director pre-approval workflow.
- Paying / claiming IHSS travel hours.
- Migrating payroll approval reminders onto `Notifications::Deliver` (optional cleanup later).

## Goals file

When shipped, check the gap-alert and overtime-alert items in [`.cursor/project-goals.mdx`](.cursor/project-goals.mdx); leave the "Calculate distance and estimate drive time" sub-item open.
