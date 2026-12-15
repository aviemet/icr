---
name: Agency data import
overview: "Prepare a full-cutover rehearsal import from Google Drive into ICR: inventory the live exports, map them onto existing models, load people/schedules/clinical/documents through Active Record, and leave logins dormant until two admins are enabled by hand."
todos:
  - id: collect-exports
    content: Collect Drive inventory, workbook/Doc/calendar/file exports, agency settings, role map, two admin emails, rehearsal start date, and identity keys into a gitignored folder.
    status: pending
  - id: inspect-and-map
    content: Inventory dropped files and write a sanitized source-to-ICR mapping, including required-field gaps and a cleanup queue.
    status: pending
  - id: build-importer
    content: Add an idempotent importer and rake task that load through Active Record, encrypt PHI, skip invitation mail, and emit a reconciliation report.
    status: pending
  - id: load-people-and-care
    content: Import settings, catalogs, people, dormant users, caseloads, households, clinical/HR records, and documents.
    status: pending
  - id: load-schedules-and-payroll
    content: Import all calendar shifts, attach pay periods and timesheets, finalize periods before the rehearsal start date, leave the current period open.
    status: pending
  - id: verify-rehearsal
    content: Reconcile counts, check payroll lockstep, sign in as the two admins, and browser-check people, calendar, payroll, and documents.
    status: pending
isProject: false
---

# Agency data import for testing

This plan gets a rehearsal database that can run people, caseloads, schedules, hours, documents, and clinical records from the agency's Google Drive. Pay rates stay out of this load. Hours come from client calendar sheets. Employee numbers are optional.

Raw files stay gitignored under [`.cursor/assets/Google Sheets/`](.cursor/assets/Google%20Sheets/) (already ignored). Never commit names, phones, emails, addresses, DOBs, UCIs, or clinical text. Findings that must live in git stay sanitized, same rule as [`.cursor/artifacts/google-sheets/README.mdx`](.cursor/artifacts/google-sheets/README.mdx).

## Decisions already locked

- First test is a full cutover rehearsal: people, schedule, payroll hours, documents, and clinical records.
- Sources are Drive: per-client Google Sheets calendars, tracking sheets, client Docs, employee Docs.
- Import every dated shift the calendar sheets still contain.
- Create Person + User for imported people. Do not send invitation mail. Only two admins will sign in at first; every other login decision is manual after that.
- Paychex remains the time-off bank. This app does not earn or enforce PTO.
- Existing seeds stay the catalog baseline: categories, service types, regional centers, Attendant / Facilitator / Director, requirement types, report definitions, compliance forms.

## What I still need from you

Drop this into the gitignored assets folder, or a sibling gitignored folder named in that drop:

1. A Drive inventory: folder names, file names, and which copy is canonical when several versions exist.
2. Current exports of every tracking workbook (employee grid, hiring tracker, client tracker, IHSS sheets if they still carry authorized hours).
3. One Google Doc export per client and per employee (`.docx` is fine).
4. Every client calendar sheet, plus household sheets if those exist.
5. Attached files that should land as ICR Documents (IDs, credentials, face sheets, training manuals).
6. Agency settings the rehearsal host must match: company name, regional center, pay period type and dates, IHSS assignment mode (shift vs period), co-employer, overnight service types, first day of week.
7. Role map: agency labels (Attendant, Facilitator, Director, Manager, Behaviorist, Admin) onto job titles. Seeded titles today are Attendant, Facilitator, and Director.
8. The two admin emails and passwords for the rehearsal host.
9. Rehearsal start date: which pay period testers will treat as current.
10. Identity keys you trust: UCI, client number, employee email, legal name. ICR matches UCI by exact equality only.

Missing emails block User creation. The importer will use the source email when present and a unique non-deliverable placeholder when absent, so every imported person still has a dormant user.

## Inspection, then mapping

After the drop, inventory every file and write a sanitized mapping note: source file -> ICR record, required ICR fields that the source can fill, and rows that must go to a cleanup queue.

Required client create fields that Docs or sheets must supply: first name, last name, DOB, `preferred_language`, and a referral source (`regional_center` or `referred_by_other`). Employed employees need `active_at`. Terminated employees need `inactive_at` and `termination_reason`.

Calendar sheets are the hours source. Each shift row needs client(s), assignee (employee or natural support), start, end, and a service type that maps onto the seeded catalog (Regular, Overnight, On-Call, Training, Natural Support, and the rest). Household shifts need household membership imported first. Shifts cannot recur; each calendar cell becomes one `Shift` plus `Calendar::Event`.

Google Docs that are not consistently structured attach as encrypted `Document` / `DocumentVersion` files. Structured fields get extracted only where headings are stable. Unstable Doc content stays in the document library and a human cleanup list.

## Import pipeline

Build a repeatable, idempotent importer under `app/services/import/` with a rake task. It reads the gitignored drop, runs Active Record so encryption and model validations apply, and writes a reconciliation report of counts, unmatched rows, and failed validations. Logs use source keys and counts, never clinical text.

Load order:

```mermaid
flowchart TD
  settings[AgencySettingsAndCatalogs]
  people[EmployeesClientsDoctorsContacts]
  users[DormantUsers]
  rels[JobTitlesCaseloadsAttendantsHouseholds]
  clinical[ClinicalRecordsAndRequirements]
  schedules[ShiftsFromClientCalendars]
  payroll[PayPeriodsAndTimesheets]
  docs[EncryptedDocuments]
  verify[ReconciliationAndUICheck]

  settings --> people --> users --> rels --> clinical --> schedules --> payroll --> docs --> verify
```

1. Apply agency settings and any extra job titles, trainings, credential names, document categories, and requirements the sheets actually use.
2. Import employees and clients, then doctors and support contacts. Match on the chosen identity keys. Re-runs update the same records.
3. Create dormant users without calling `People::Invite` (that path sends mail). Leave imported users unable to sign in until an admin enables the two testers.
4. Import job title assignments, facilitator caseloads (`ClientsManager`), attendant assignments, and households.
5. Import clinical and HR facts that have a real model: allergies, diagnoses, prescriptions, life details, emergency plans, credentials, clearances, identifications, training completions, IHSS authorized hours, IPP dates.
6. Import every dated shift from the client calendars. Saving a shift already calls `PayPeriod.attach_shift!`, which materializes the containing pay period and timesheet.
7. Finalize pay periods that end before the rehearsal start date so historical hours are locked. Leave the current period open for testers to approve and close.
8. Attach Drive files through the existing Document path so Lockbox encrypts the bytes.

Development seeds in [`db/seeds/10_development.rb`](db/seeds/10_development.rb) stay demo-only. The rehearsal host loads required seeds, then the importer, on an empty database.

## Verification

- Reconciliation: source row counts vs imported clients, employees, caseloads, attendants, households, shifts, documents.
- Holistic lockstep: for one pay period, payroll employee ids, hours, and timesheets describe the same roster as the schedule that created them.
- Spot-check one client across load, show props, calendar, documents, and clinical tabs.
- Sign in as the two admins on the rehearsal host. Confirm other imported users cannot sign in and received no invite mail.
- Browser pass on clients index/show, employees, caseloads, a client calendar, payroll current period, and a document download.

Specs cover importer invariants: identity matching, idempotent re-run, shift-to-timesheet attach, dormant users with no invite, and encrypted PHI written through models. Run the import specs plus related request/model specs, then `yarn fix` after edits. A full `yarn verify` runs if this becomes a completed plan build.

## Out of this first load

- Pay rates and payroll dollar amounts.
- Invitation emails and attendant/client logins.
- Applicant pipeline depth, MAR logs, ISP templates, and other open Phase 10-13 goals. Those stay documents or free-text until the product owns them.
