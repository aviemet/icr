---
name: On-Call Emergency Contact
overview: "Add an optional on-call rotation (e-pager): settings on General settings (toggle, job title pool, ordered rotation list, start date, duration, phone mode), admin overrides that leave the round-robin untouched, and a dashboard card showing the current on-call employee and phone."
todos:
  - id: migrations-models
    content: "Migrations and models: Setting fields, OnCall::RotationMember, OnCall::Override (with PaperTrail), regenerate types"
    status: pending
  - id: resolver-service
    content: OnCall::CurrentAssignment service with rotation math, override precedence, phone resolution
    status: pending
  - id: controllers-routes
    content: Settings::OnCall rotation members and overrides controllers, routes, authorization
    status: pending
  - id: dashboard-payload
    content: Add on_call to Dashboard::Stats, serializer, and generated types
    status: pending
  - id: settings-ui
    content: General settings band with toggle, conditional fields, rotation editor, overrides table, preview
    status: pending
  - id: dashboard-ui
    content: OnCallPanel on dashboard with tel link, override badge, no-phone state; en.json strings
    status: pending
  - id: specs
    content: RSpec service, request, and dashboard lockstep specs; Vitest for panel and settings reveal logic
    status: pending
  - id: docs-verify
    content: Update icr.mdx and project-goals, run yarn fix, then yarn verify at completion
    status: pending
isProject: false
---

# On-Call Emergency Contact

## Design

The current on-call employee is computed, never stored: `rotation[((today - start_on) / duration_days).floor % rotation.size]`. Overrides sit on top of that result for a date range, so the round-robin for all later periods is unaffected.

```mermaid
flowchart LR
  settings[Setting fields] --> resolver[OnCall::CurrentAssignment]
  members[on_call_rotation_members ordered] --> resolver
  overrides[on_call_overrides date ranges] --> resolver
  resolver --> stats[Dashboard::Stats on_call]
  stats --> card[OnCallPanel on dashboard]
```

## Data

- `Setting` fields (in [app/models/setting.rb](app/models/setting.rb), plus `DEFAULT_SETTINGS` entries):
  - `on_call_enabled` boolean, default false
  - `on_call_job_title_id` string (uuid), optional; defines the eligible pool
  - `on_call_rotation_starts_on` date string; the first member's 24-hour period begins at 00:00 on this day in `default_timezone`
  - `on_call_duration_days` integer, default 7, validated 1..365; the number of whole 24-hour days each member is on call (no unit selector, no partial days)
  - `on_call_phone_mode` string, `shared` | `employee`, default `shared`
  - `on_call_shared_phone` string
  - Validations only apply when enabled (job title, start date, and shared phone required when relevant).
- New table `on_call_rotation_members`: `employee_id` (uuid FK, unique, cascade delete), `position` integer. Model `OnCall::RotationMember`.
- New table `on_call_overrides`: `employee_id` (uuid FK), `starts_on` date, `ends_on` date (inclusive), `reason` text optional. Model `OnCall::Override`; validates `ends_on >= starts_on`. PaperTrail on both models per the audit decision in `.cursor/icr.mdx` (actor lives on versions).
- Run the annotate/serializer type generation so `Schema.Setting` and new serializer types regenerate.

## Backend

- `OnCall::CurrentAssignment` service (new, `app/services/on_call/`):
  - Rotation = ordered members filtered to `Employee.actively_employed` whose job title matches `on_call_job_title_id`. Eligible employees missing from the list append after listed ones, sorted by name, so nobody is silently dropped.
  - Returns a value object: `employee`, `period_starts_on`, `period_ends_on`, `phone`, `overridden`, `rotation_employee` (who the rotation alone would pick).
  - Latest-created override covering `today` wins.
  - Phone: `shared` mode uses `on_call_shared_phone`; `employee` mode uses `employee.person.contact.primary_phone` number (with extension). A missing phone returns nil and the UI shows an explicit "no phone on file" state.
  - Returns nil when disabled, start date missing, or rotation is empty.
- Dashboard: add `on_call` (nullable) to `Dashboard::Stats` Payload and a `Dashboard::Stats::OnCallSerializer`, wired in `Dashboard::StatsSerializer`. Same nil-user behavior as the other stats (nil user still works). Visible to every user who can open the dashboard.
- Controllers under `Settings::OnCall::`:
  - `RotationMembersController#update`: replaces the ordered employee id list in one transaction.
  - `OverridesController#create` and `#destroy`.
  - Both `authorize Setting` and redirect back to General settings.
- Routes in the `settings` namespace; run the routes annotation task (`@route` comments are used in controllers).
- `SettingsController` general update continues to handle the scalar fields via `Setting.editable_keys`.

## Frontend

- [app/frontend/domains/Settings/General/Form.tsx](app/frontend/domains/Settings/General/Form.tsx): new `FormBand` "On-Call Emergency Contact" with a `Switch name="settings.on_call_enabled"`. When on, reveal (inside a `Grid`, per form-layout rule): job title (`JobTitlesDropdown`), rotation start date, rotation length in days (default 7), phone mode `RadioGroup`, shared phone `TextInput` (only when mode is `shared`).
- New domain folder `app/frontend/domains/Settings/OnCall/`, one component per file:
  - `RotationMembersEditor` - pick from employees with the chosen job title, reorder, save (separate from the settings form submit, since it posts to its own endpoint).
  - `OverridesTable` plus `OverrideForm` - list active and upcoming overrides, add (employee, start date, end date prefilled to the current period, reason), delete.
  - `UpcomingRotationPreview` - next few periods, so admins can sanity check order and anchor.
- Dashboard: new `app/frontend/domains/Dashboard/OnCallPanel.tsx` built on `MetricTile`/`MetricLine` from `@/features`, rendered in [app/frontend/domains/Dashboard/index.tsx](app/frontend/domains/Dashboard/index.tsx) when `dashboard.on_call` is present. Shows name, job title, period range, phone as a `tel:` link via the existing `PhoneNumber` formatter, and an "Override" badge when substituted.
- Add en.json strings (Title Case for buttons).

## Specs

- `spec/services/on_call/current_assignment_spec.rb`: week rollover and modulo wrap, start date in the future, custom duration, ineligible/terminated members skipped, unlisted eligible employees appended, override wins for its range and the next period returns to pure round-robin, latest override wins on overlap, phone mode `shared` vs `employee`, missing phone.
- Request specs: settings update of the new fields with validations; rotation members replace; override create/destroy; non-admin authorization.
- Dashboard lockstep spec: `Dashboard::Stats` `on_call` employee/phone equal what `CurrentAssignment` returns, and the payload is absent when disabled.
- Vitest: dashboard `OnCallPanel` renders override state and the no-phone state; settings form reveals fields only when the toggle is on and the shared phone field only in `shared` mode.

## Docs and finish

- Add a short "On-call rotation" entry under Domain lore in `.cursor/icr.mdx` (computed-not-stored rotation, overrides are date ranges layered on top, anchor/duration change reshapes assignments), and tick any matching item in `.cursor/project-goals.mdx`.
- Finish with `yarn fix` and targeted specs; run `yarn verify` once at plan completion.

## Notes for you

- Editing the member list or anchor/duration re-maps who is on call for the current and future periods (modulo math). Overrides stay valid because they are date ranges, so use an override for one-off substitutions and the member list for permanent order changes.
- Each rotation period is 24/7 for its full length. Duration is a whole-day count (default 7), so 3-day or 10-day rotations stay possible without a days/weeks selector.
- Handoffs happen at 00:00 in the agency's `default_timezone`. If a mid-day handoff is ever needed, the start field would need a time component; the plan does not add one.