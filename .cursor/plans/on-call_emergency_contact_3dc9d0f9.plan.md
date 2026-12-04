---
name: On-Call Emergency Contact
overview: "Add an optional after-hours on-call rotation (labeled per company, e.g. E-Pager): settings with explicit apply-now or apply-from-date edits, one stored period row per handoff for audit, admin overrides, a dashboard card for the current holder and phone, and an on-call log where entries link to the period and can escalate to a linked incident report."
todos:
  - id: migrations-models
    content: "Migrations and models: Setting fields, OnCall::RotationMember, OnCall::Override, OnCall::Period (PaperTrail, unique starts_at), OnCall::LogEntry (encrypted summary and action_taken, on_call_period_id, optional client and incident_report link); regenerate types"
    status: completed
  - id: schedule-service
    content: "OnCall::Schedule: cycle grid from settings (00:00 default_timezone, calendar-day duration), holder for a cycle index, forward generation to a horizon"
    status: completed
  - id: period-edits
    content: "OnCall::Periods::ApplyEdit: apply-now (truncate in-progress row at now, regenerate forward) and apply-from-date (regenerate rows at or after a future handoff); frozen rows untouched"
    status: completed
  - id: resolver-service
    content: "OnCall::CurrentAssignment: lookup of the period row covering now, override row wins over rotation row; nil when disabled"
    status: completed
  - id: controllers-routes
    content: Settings::OnCall rotation members, overrides, and edit-scope controllers; OnCall log controller; routes; authorization
    status: completed
  - id: escalation
    content: "Escalate action: create an IncidentReport prefilled from a log entry and set incident_report_id; client required at escalation time because IncidentReport.client_id is NOT NULL"
    status: completed
  - id: dashboard-payload
    content: Add on_call to Dashboard::Stats, serializer, and generated types
    status: completed
  - id: settings-ui
    content: "General settings band: toggle, label, conditional fields, rotation editor with explicit Apply Now / Apply From Date choice, overrides table, upcoming periods preview"
    status: completed
  - id: dashboard-ui
    content: OnCallPanel on dashboard with tel link, override badge, no-phone state, link to log; en.json strings
    status: completed
  - id: log-ui
    content: "Log page under app/frontend/pages/OnCall/Log with domain components in app/frontend/domains/OnCall/Log: entry list, entry form (occurred_at required, client optional, wiki-style edit), version history list, escalate action"
    status: completed
  - id: seeds
    content: "Dev seeds in db/seeds/10_development.rb: on_call_enabled true, on_call_label E-Pager, weekly duration (7), single shared phone, rotation members from seeded employees with the on-call job title"
    status: completed
  - id: specs
    content: "RSpec: schedule grid and wrap, apply-now split, apply-from-date freeze, override precedence, log period link, escalation, request and authorization, dashboard lockstep; Vitest for panel, settings reveal, and edit-scope choice"
    status: completed
  - id: docs-verify
    content: Update icr.mdx and project-goals, run yarn fix, then yarn verify at completion
    status: in_progress
isProject: false
---

# On-Call Emergency Contact

## Scope

The on-call line (labeled per company via `on_call_label`, "E-Pager" in dev) is the after-hours contact for attendants. Attendants call it for any emergency or issue outside business hours; during business hours they contact their facilitator. Some calls become special incidents that require reporting to the regional center under Title 17 section 54327 (initial report by phone or electronic submission within 24 hours of learning of the incident, written report within 48 hours). The call log is the timestamped intake record. It is separate from the special incident report, which is the regulated filing.

## Design

Each handoff is a stored row in `on_call_periods`. A row records who held the line for a time span and the phone at that time. Rows are written once their span starts and are never recomputed afterward. Rotation edits change only rows that have not started. Audit questions ("who was on call at time T") are a single row lookup.

```mermaid
flowchart LR
  settings[Setting fields incl. on_call_label] --> schedule[OnCall::Schedule grid]
  members[on_call_rotation_members ordered] --> schedule
  schedule -->|generate forward| periods[(on_call_periods)]
  overrides[on_call_overrides] -->|override rows| periods
  periods --> resolver[OnCall::CurrentAssignment]
  resolver --> stats[Dashboard::Stats on_call]
  stats --> card[OnCallPanel]
  periods --> entries[OnCall::LogEntry on_call_period_id]
  entries -->|escalate| incident[IncidentReport]
```

## Edit Scope

Rotation, start date, duration, shared phone, and phone mode edits show one explicit choice, matching the recurring-event `edit_scope` pattern in `.cursor/icr.mdx`:

- **Apply Now:** the holder switches at the moment of save. The in-progress row ends at `now`; a replacement row starts at `now`, held by the new order's holder for that cycle. Rows after the cycle are regenerated.
- **Apply From Date:** the change takes effect at a chosen future handoff on the new schedule. Rows starting before that handoff are untouched. Rows at or after it are deleted (PaperTrail keeps their versions) and regenerated.
- Past rows and the row in progress under "Apply From Date" are never rewritten.
- Overrides are separate rows that sit on top of rotation rows. Rotation edits never modify an override row, and override creation never modifies a rotation row.

## Data

- `Setting` fields (in [app/models/setting.rb](app/models/setting.rb), plus `DEFAULT_SETTINGS` entries):
  - `on_call_enabled` boolean, default false
  - `on_call_label` string, default "On-Call"; the name shown across the settings band, dashboard panel, and log page (dev seed: "E-Pager")
  - `on_call_job_title_id` string (uuid), optional; defines the eligible pool
  - `on_call_rotation_starts_on` date string; the first cycle begins at 00:00 on this day in `default_timezone`
  - `on_call_duration_days` integer, default 7, validated 1..365; whole calendar days per cycle (no partial days)
  - `on_call_phone_mode` string, `shared` | `employee`, default `shared`
  - `on_call_shared_phone` string
  - Validations only apply when enabled (job title, start date, label, and shared phone required when relevant).
- New table `on_call_rotation_members`: `employee_id` (uuid FK, unique, cascade delete), `position` integer. Model `OnCall::RotationMember`.
- New table `on_call_overrides`: `employee_id` (uuid FK), `starts_at` datetime, `ends_at` datetime, `reason` text optional. Model `OnCall::Override`; validates `ends_at > starts_at`. PaperTrail on the model.
- New table `on_call_periods`:
  - `starts_at` datetime, required, unique
  - `ends_at` datetime, required
  - `employee_id` uuid FK, required
  - `phone` string snapshot, nullable (nil renders the "no phone on file" state)
  - `source` string, `rotation` | `override`
  - `override_id` uuid FK, nullable, set when `source` is `override`
  - Model `OnCall::Period`, PaperTrail. Actor lives on versions; no `*_by` columns.
  - Index on `(source, starts_at, ends_at)` for the covering lookup.
- New table `on_call_log_entries`:
  - `occurred_at` datetime, required; the time the call came in. The SIR 24-hour clock starts when the vendor learns of the incident, so this value is entered, never defaulted.
  - `on_call_period_id` uuid FK, required; the row covering `occurred_at`. This replaces an employee snapshot: the period row already records the holder and phone.
  - `client_id` uuid FK, optional.
  - `caller_name` string, required (attendant name, free text).
  - `summary` text, required, `encrypts`.
  - `action_taken` text, optional, `encrypts`.
  - `incident_report_id` uuid FK, optional; set when the entry is escalated.
  - Model `OnCall::LogEntry` with PaperTrail. No `*_by` columns.
- Run the annotate/serializer type generation so `Schema.Setting` and new serializer types regenerate.

## Backend

- `OnCall::Schedule` (new, `app/services/on_call/schedule.rb`): pure functions over settings.
  - `cycle_index_at(time)` and `cycle_bounds(index)` on the calendar-day grid anchored at `on_call_rotation_starts_on` 00:00 in `default_timezone`. Uses `ActiveSupport::TimeZone` day arithmetic so DST days do not shift handoffs.
  - `holder_for(index)`: ordered members filtered to `Employee.actively_employed` with the on-call job title; eligible employees missing from the list append after listed ones, sorted by name. `rotation[index % size]`.
  - Returns nil when disabled, the start date is missing, or the rotation is empty.
- `OnCall::Periods::ApplyEdit` (new, `app/services/on_call/periods/apply_edit.rb`): takes `scope` (`now` | `from_date`) and an effective time. Runs in one transaction. Apply Now truncates the covering rotation row, inserts the replacement, and regenerates forward to a horizon (for example 8 cycles). Apply From Date validates the effective time is a handoff on the new grid, destroys rotation rows at or after it, and regenerates from it.
- Generation: `OnCall::Periods::EnsureThrough` (idempotent, like `PayPeriod.for_period_dates` in [app/models/pay_period.rb](app/models/pay_period.rb)). Inserts missing rotation rows up to a horizon and never updates a row whose `starts_at` has passed. Called from a GoodJob cron (GoodJob is in the [Gemfile](Gemfile)) and on demand from the dashboard and log reads so a missed run cannot leave a gap.
- Override creation: inserts an `OnCall::Period` with `source: override` for `[starts_at, ends_at)`. Only the override row is written.
- `OnCall::CurrentAssignment` (new, `app/services/on_call/current_assignment.rb`): finds the period covering now. An override row covering now wins; otherwise the rotation row. Returns a value object with `employee`, `period` bounds, `phone`, `overridden`, and `rotation_employee` (the rotation row's holder for that time).
- Log create: `on_call_period_id` is the row covering `occurred_at`. Entries for past times link to frozen rows.
- Escalation: `OnCall::LogEntries::EscalateService` builds an `IncidentReport` from the entry (`occurred_at`, `description` from `summary`, `location` left blank, `client` required on the form because `IncidentReport.client_id` is NOT NULL), saves both in one transaction, and sets `incident_report_id`. Escalating an entry that already has an incident report redirects to that report.
- Dashboard: add `on_call` (nullable) to `Dashboard::Stats` Payload and a `Dashboard::Stats::OnCallSerializer`, wired in `Dashboard::StatsSerializer`. Same nil-user behavior as the other stats. Visible to every user who can open the dashboard.
- Controllers under `Settings::OnCall::`:
  - `RotationMembersController#update`: replaces the ordered employee id list with the chosen edit scope.
  - `OverridesController#create` and `#destroy`. Destroy of an override row deletes that row only.
  - Both `authorize Setting` and redirect back to General settings.
- Log controller under `OnCall::`: index (paginated, newest first), create, update, escalate, history. Authorized by the `on_call_log` catalog action.
- Routes in the `settings` namespace for rotation and overrides; a top-level `on_call` log route; run the routes annotation task (`@route` comments are used in controllers).
- `SettingsController` general update continues to handle the scalar fields via `Setting.editable_keys`. Scalar schedule fields route through `ApplyEdit` with the chosen scope.

## Frontend

- [app/frontend/domains/Settings/General/Form.tsx](app/frontend/domains/Settings/General/Form.tsx): new `FormBand` titled from `on_call_label` with a `Switch name="settings.on_call_enabled"`. When on, reveal (inside a `Grid`, per form-layout rule): label `TextInput`, job title (`JobTitlesDropdown`), rotation start date, rotation length in days (default 7), phone mode `RadioGroup`, shared phone `TextInput` (only when mode is `shared`).
- Edit scope control: when a schedule field or the rotation list changes, a `SegmentedControl` or `RadioGroup` asks "Apply Now" or "Apply From Date" (date picker limited to upcoming handoffs). Default is Apply From Date.
- New domain folder `app/frontend/domains/Settings/OnCall/`, one component per file:
  - `RotationMembersEditor` - pick from employees with the chosen job title, reorder, save with the edit scope.
  - `OverridesTable` plus `OverrideForm` - list active and upcoming override rows, add (employee, start and end date-time, reason), delete.
  - `UpcomingRotationPreview` - the next rotation rows from `OnCall::Schedule`, so admins see order and timing before saving.
- Dashboard: new `app/frontend/domains/Dashboard/OnCallPanel.tsx` built on `MetricTile`/`MetricLine` from `@/features`, rendered in [app/frontend/domains/Dashboard/index.tsx](app/frontend/domains/Dashboard/index.tsx) when `dashboard.on_call` is present. Shows name, job title, period range, phone as a `tel:` link via the existing `PhoneNumber` formatter, an "Override" badge when substituted, and a link to the log page.
- Log page: `app/frontend/pages/OnCall/Log/index.tsx` (thin entrypoint). Components in `app/frontend/domains/OnCall/Log/`: `LogEntriesTable`, `LogEntryForm` (occurred_at required, client optional, caller name, summary, action taken), `EscalateButton` (opens a client picker when the entry has no client, then creates the incident report), `VersionHistoryList` (versions with timestamp, editor, and changed fields).
- Add en.json strings (Title Case for buttons).

## Log Access and Editing

- Access: admins and employees whose job title grants a new catalog action, `on_call_log` (read and write). Follows `.cursor/icr.mdx` title-scoped gates: add to `PermissionsCatalog`, grant to facilitator and clinical titles in `db/seeds/02_required_permissions.rb`, check via `standard_auth` / `job_title_allows?`. No job title names in policies.
- Editing is wiki style: any permitted user edits any entry in place.
- History: PaperTrail on `OnCall::LogEntry`. The entry page lists versions with timestamp, editor (from `whodunnit`), and changed fields. No separate revision tables, no diff engine.
- PHI check before the history view ships: `ApplicationRecord` enables `has_paper_trail` globally and no config excludes encrypted attributes. Verify whether `versions.object` and `object_changes` store plaintext for `summary` and `action_taken`. If they do, exclude those attributes from PaperTrail on `OnCall::LogEntry` and keep history as field-level change markers, or encrypt the version payload. This affects the existing `IncidentReport` and `Client::HospitalVisit` encrypted fields too, so flag it separately if confirmed.
- Each version read on the history view records `SensitiveAccessEvent` like client clinical show.

## Dev seeds

- [db/seeds/10_development.rb](db/seeds/10_development.rb): on_call_enabled true, `on_call_label` "E-Pager", `on_call_duration_days` 7, `on_call_phone_mode` shared, one development phone number in 555 test range, rotation starts on the Monday of the current week in `default_timezone`, rotation members from the seeded employees with the on-call job title. Seeds call `OnCall::Periods::EnsureThrough` so the dev dashboard has a current row immediately.

## Docs and finish

- Add a short "On-call rotation" entry under Domain lore in `.cursor/icr.mdx`: handoffs are stored period rows, rotation edits are scoped Apply Now or Apply From Date, rows never rewrite once started, overrides are separate rows, and the log is an intake record separate from the SIR.
- Tick any matching item in `.cursor/project-goals.mdx`; the SIR deepening item there is the dependency for the escalation fields.
- Finish with `yarn fix` and targeted specs; run `yarn verify` once at plan completion.

## Open Questions

- Retention: the call log's retention period and whether DDS can request it. Compliance should confirm; this plan does not set a retention rule.
- Escalation `reported_to`: default blank, required at escalation, or defaulted to the on-call employee's facilitator?

## Notes for you

- Rotation edits are explicit. Apply Now changes the holder immediately; Apply From Date changes it at a chosen future handoff. Neither rewrites a past handoff.
- Each cycle is 24/7 for its full length. Duration is a whole-day count (default 7), so 3-day or 10-day rotations stay possible without a days/weeks selector.
- Handoffs happen at 00:00 in the agency's `default_timezone`. Apply Now is the only path that creates a mid-day handoff.
- Log entries use PHI encryption and PaperTrail the same way `IncidentReport` does. Reads of entries tied to a client should record `SensitiveAccessEvent` like client clinical show.
