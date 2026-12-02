---
name: PHI docs security
overview: Rewrite Phase 2 in the roadmap for a real Document Management System plus HIPAA/SOC2-ready technical safeguards, then implement self-hosted encrypted file storage (no Amazon), a first-class Document domain (categories, versions, ACLs), application-level PHI column encryption, and sensitive-access auditing end to end.
todos:
  - id: roadmap-phase2
    content: Rewrite Phase 2 in project-goals.mdx for DMS + PHI security; update checkboxes as work ships
    status: completed
  - id: secure-storage
    content: Encrypted Disk attachments via Lockbox; authorized streamed downloads only (no Amazon/S3)
    status: completed
  - id: document-domain
    content: Document + DocumentVersion models, categories, policies, migrate existing blobs, Identification wiring, UI
    status: completed
  - id: phi-encryption
    content: Active Record Encryption keys, encrypt PHI columns, search/query adjustments, data migration, specs
    status: completed
  - id: access-audit
    content: SensitiveAccessEvent for client PHI views and document downloads + admin listing
    status: completed
  - id: verify
    content: Holistic lockstep specs, README/ops notes, yarn verify, final checkbox sync
    status: completed
isProject: false
---

# Phase 2: Documents and PHI Security

## Context

Today Phase 2 checkboxes are all open, but Employee/Client already have thin Active Storage attach/list/delete on local Disk (including production). Client PHI (diagnoses, allergies, life details, Medi-Cal/UCI, identification numbers, incident text, DOB, etc.) is plaintext in Postgres. Mutations are PaperTrail-audited; reads and downloads are not. `Auth::SecretBox` only covers TOTP secrets.

HIPAA/SOC2 do not require one magic gem. Scrutinizable technical posture is **defense in depth**: storage-level encryption (files + DB volumes), **application-level** encryption so a DB or filesystem dump alone is not enough, least-privilege auth already in Pundit/caseload, and auditable access to sensitive surfaces. Org policies, BAAs, and host ops remain outside the app; this plan builds the technical controls the product can own and evidence later.

**Constraint:** no Amazon / AWS services in any form (no S3, no `aws-sdk`, no IAM/KMS). Storage stays self-hosted.

## Encryption posture (chosen)

- **Files:** keep Active Storage **Disk** (dev/test/production). Encrypt PHI document bytes at the application layer with **Lockbox** `encrypts_attached` on `DocumentVersion` (and other sensitive attachments that need the same bar). Downloads only through authenticated controllers that authorize, log access, decrypt, and `send_data` / stream — serializers never expose raw blob URLs for those files. Disk root stays outside the public web tree.
- **DB columns:** Rails **Active Record Encryption** on high-sensitivity PHI attributes. Non-deterministic by default; **deterministic only** where equality lookup/search is required (`uci_number`, identification `number`). Keys from credentials/ENV with `previous` keys for rotation. Encrypted attrs auto-filtered from logs.
- **Host baseline (documented ops requirement, not app-enforced):** encrypted OS/Postgres volumes and TLS to Postgres in production (`sslmode` via `DATABASE_URL`). README/ops note states the requirement for SOC2 evidence later.
- **Out of scope for this build:** Amazon/AWS; claiming HIPAA/SOC2 certification; encrypting every string on Client show (names stay plaintext for UX/search); virus scanning (later goal); third-party object stores.

```mermaid
flowchart LR
  user[AuthorizedUser] --> app[RailsApp]
  app --> authz[PunditCaseload]
  authz --> phi[(EncryptedPHIColumns)]
  authz --> docs[DocumentVersions]
  docs --> disk[EncryptedDiskBlobs]
  app --> accessLog[(SensitiveAccessEvents)]
  app --> versions[(PaperTrailVersions)]
```

## Roadmap update (first change)

Rewrite [`.cursor/project-goals.mdx`](.cursor/project-goals.mdx) Phase 2 to match reality and the build below. Mark existing attach UI as a completed precursor only where accurate; leave new DMS/PHI items open until shipped. Suggested structure:

- Secure file storage (self-hosted Disk + app-level file encryption + authorized streamed downloads)
- Document upload/management with categories, versions, document ACL
- Associations (Client, Employee, Identification; migrate existing blobs)
- PHI column encryption + key rotation readiness
- Sensitive access audit (client clinical surfaces + document download)
- Production volume encryption and DB TLS ops requirements documented

Check boxes as each slice lands in the same change that completes it.

## Build plan

### 1. Secure file storage (self-hosted)

- Stay on Active Storage Disk in all environments; do **not** add `aws-sdk-s3` or an `amazon` service.
- Add Lockbox; `encrypts_attached :file` on `DocumentVersion` (migrate existing plaintext attachments with Lockbox's migrating path where needed).
- Harden serving: PHI documents download only via authorized controller actions that log `SensitiveAccessEvent` then stream decrypted bytes. Stop putting long-lived `rails_blob_path` URLs in document serializers.
- Production Disk root: configurable path (ENV) outside `public/`; README documents permissions and volume encryption.
- Portrait/images/resume may remain ordinary Disk attachments unless they are treated as PHI files; Document DMS path is encrypted. Prefer encrypting Identification scans and Document versions for sure.

### 2. First-class Document domain

Replace undifferentiated `has_many_attached :documents` as the product model with:

- `Document` — polymorphic `documentable`, `category` via existing [`Categorizable`](app/models/concerns/categorizable.rb) / [`Category`](app/models/category.rb) (add `Document` to `CATEGORIZABLE_TYPES` + seeds in [`db/seeds/01_required_categories.rb`](db/seeds/01_required_categories.rb): e.g. Care Plan, Medical, Authorization, Identification, HR, Other)
- `DocumentVersion` — `document`, integer version, `uploaded_by`, `has_one_attached :file` + Lockbox encryption, MIME/size validation via existing [`Attachment::Config`](app/models/concerns/attachment/config.rb) (+ spoofing_protection)
- Controllers under Clients/Employees (and Identification nested where wired): create document or new version, destroy, download
- `DocumentPolicy` — show/download if parent `show?`; mutate if parent `update?`; PermissionsCatalog entry if needed for job-title matrix consistency
- Migrate existing Client/Employee Active Storage `documents` attachments into `Document` + `DocumentVersion` records; keep `HasImages` / portrait / resume / cover_letter on current associations
- Wire Identification file attach path that today includes concerns but has no controller/serializer/UI

Frontend: evolve [`app/frontend/domains/Clients/Documents`](app/frontend/domains/Clients/Documents) and Employees counterpart — category on upload, version history per document, download via authorized route. Reuse `DropzoneField` / `CollectionPanel`; no duplicated local widgets.

### 3. PHI column encryption

Enable Active Record Encryption (primary + deterministic keys + key derivation salt in credentials; support `previous` keys).

Encrypt (non-deterministic unless noted):

- `Client`: `medi_cal_number`, `uci_number` (**deterministic** — used in search), `communication_notes`, `ihss_notes`
- `Identification`: `number` (**deterministic**), `notes`, sensitive `extra_fields` as needed
- `Client::Diagnosis`: `name`, `code`, `notes`
- `Client::Allergy`: `name`, `reaction`, `notes`
- `Client::LifeDetail`: `adls`, `adaptive_supports`, `behavior_supports`, `routines`, `risk_flags`
- `Client::HospitalVisit`: `reason`, `notes`
- `IncidentReport`: `description`, `location`
- `Person`: `dob` (deterministic only if equality queries require it; otherwise non-deterministic)

Adjust [`PgSearchable`](app/models/client.rb) / queries that currently hit encrypted columns: deterministic ciphertext equality or search on non-encrypted labels only. Migrate existing rows with a reversible data migration that encrypts in place (batch; idle-lock aware).

Specs: encrypt/decrypt round-trip; deterministic lookup; log filter; PaperTrail stores ciphertext-shaped values.

### 4. Sensitive access auditing

Add `SensitiveAccessEvent` (mirror shape of [`AuthenticationEvent`](app/models/authentication_event.rb): user, action, record type/id, IP, user_agent, metadata jsonb).

Record on:

- Client show (and clinical nested tab loads that return PHI props, if separate requests)
- Document download

Admin-readable index (settings/security or adjacent) with serialization parallel to auth events. Do not store decrypted field contents in metadata.

### 5. Holistic integrity and finish

- Trace one Client document: upload → version row → encrypted disk blob → authorized streamed download → access event; serializers and UI keys lockstep.
- Request specs for authz denial, download logging, category requirement, version append.
- Update README with self-hosted storage, Lockbox file encryption, AR Encryption key rotation, and ops volume-encryption / DB TLS requirements. Explicitly no Amazon dependency.
- Add lasting non-obvious lore to [`.cursor/icr.mdx`](.cursor/icr.mdx) only if needed (e.g. deterministic UCI search + Document version identity).
- Run `yarn fix` during work; `yarn verify` when the plan build completes.

## Primary files

- [`.cursor/project-goals.mdx`](.cursor/project-goals.mdx) — Phase 2 rewrite + checkbox progress
- [`config/storage.yml`](config/storage.yml) (Disk only), production Disk root via ENV
- New: `app/models/document.rb`, `document_version.rb`, `sensitive_access_event.rb`, policies, serializers, download controllers
- [`app/models/category.rb`](app/models/category.rb), seeds
- Client/Employee document controllers + frontend Domains Documents
- Lockbox + AR Encryption config, model declarations, data migrations
- Specs under `spec/models`, `spec/requests`, `spec/policies`
