# frozen_string_literal: true

module Reports
  class SystemDefinitions
    DEFINITIONS = {
      "payroll-hours-summary" => {
        name: "Payroll Hours Summary",
        description: "Regular, overtime, double time, IHSS, company, and paid leave hours per employee for a pay period.",
        resource_key: "payroll_hours_summary",
      },
      "overtime-detail" => {
        name: "Overtime Detail",
        description: "Every shift in a pay period that earned overtime or double time under California daily and weekly rules.",
        resource_key: "overtime_detail",
      },
      "timesheet-approval-status" => {
        name: "Timesheet Approval Status",
        description: "Reviewed and unreviewed shifts, exceptions, and approval state per employee for a pay period.",
        resource_key: "timesheet_approval_status",
      },
      "shift-detail-log" => {
        name: "Shift Detail Log",
        description: "Every shift in a date range with clients, service type, IHSS hours, mileage, and review status.",
        resource_key: "shift_detail_log",
      },
      "service-note-status" => {
        name: "Service Note Status",
        description: "Missing, draft, submitted, and late service notes per shift and client, with required-notes and review status.",
        resource_key: "service_note_status",
      },
      "service-note-detail" => {
        name: "Service Note Detail",
        description: "Structured service note documentation per shift and client, with services provided, client response, and follow-up.",
        resource_key: "service_note_detail",
      },
      "open-shifts" => {
        name: "Open Shifts",
        description: "Upcoming windows where a client who needs 24-hour coverage has no coverage scheduled.",
        resource_key: "open_shifts",
      },
      "mileage-log" => {
        name: "Mileage Log",
        description: "Shifts with reported mileage for reimbursement under Labor Code 2802.",
        resource_key: "mileage_log",
      },
      "time-off-requests" => {
        name: "Time Off Requests",
        description: "Time off requests by status and kind within a date range.",
        resource_key: "time_off_requests",
      },
      "ihss-monthly-utilization" => {
        name: "IHSS Monthly Utilization",
        description: "Authorized, used, and remaining IHSS hours per client per month, with utilization percentage.",
        resource_key: "ihss_monthly_utilization",
      },
      "ihss-hours-by-provider" => {
        name: "IHSS Hours by Provider",
        description: "IHSS hours each provider worked for each client in a pay period, for timesheet reconciliation.",
        resource_key: "ihss_hours_by_provider",
      },
      "service-hours-by-client" => {
        name: "Service Hours by Client",
        description: "Delivered service hours per client and service type, including hours on shared shifts.",
        resource_key: "service_hours_by_client",
      },
      "employee-roster" => {
        name: "Employee Roster",
        description: "Employees with job title, department, hire date, manager, and contact details.",
        resource_key: "employee_roster",
      },
      "employee-requirement-expiration" => {
        name: "Employee Requirement Expiration",
        description: "Employee credentials such as CPR and First Aid that are expired or expiring soon.",
        resource_key: "employee_credential",
      },
      "health-clearance-expiration" => {
        name: "Health Clearance Expiration",
        description: "TB tests, physicals, and other health clearances that are expired or expiring soon.",
        resource_key: "health_clearance_expiration",
      },
      "employee-identification-expiration" => {
        name: "Driver's License and ID Expiration",
        description: "Employee driver's licenses and IDs that are expired or expiring soon.",
        resource_key: "employee_identification_expiration",
      },
      "requirement-compliance" => {
        name: "Requirement Compliance",
        description: "Each active employee's status against the requirements that apply to them.",
        resource_key: "requirement_compliance",
      },
      "training-completion" => {
        name: "Training Completion",
        description: "Assigned trainings with started and completed dates per employee.",
        resource_key: "training_completion",
      },
      "hires-and-separations" => {
        name: "Hires and Separations",
        description: "Employees hired or separated within a date range, with separation reasons.",
        resource_key: "hires_and_separations",
      },
      "applicant-pipeline" => {
        name: "Applicant Pipeline",
        description: "Applicants by status, desired job title, and source.",
        resource_key: "applicant_pipeline",
      },
      "client-roster" => {
        name: "Client Roster",
        description: "Clients with regional center, UCI, IHSS authorization, manager, and contact details.",
        resource_key: "client_roster",
      },
      "client-emergency-contacts" => {
        name: "Client Emergency Contacts",
        description: "Emergency and support contacts for each active client.",
        resource_key: "client_emergency_contacts",
      },
      "ipp-review-due" => {
        name: "IPP Review Due",
        description: "Active clients whose Individual Program Plan review is overdue or coming up.",
        resource_key: "ipp_review_due",
      },
      "caseload-coverage" => {
        name: "Caseload and Coverage",
        description: "Each active client's manager, attendants, and backups, flagging clients without a backup.",
        resource_key: "caseload_coverage",
      },
      "active-medications" => {
        name: "Active Medications",
        description: "Current prescriptions per client with dose, schedule, administration mode, controlled status, and prescriber.",
        resource_key: "active_medications",
      },
      "client-mar-monthly" => {
        name: "Monthly MAR",
        description: "Printable monthly Medication Administration Record for one client, with as-needed doses and staff initials.",
        resource_key: "mar_monthly",
        mode: "custom",
        format: "pdf",
      },
      "client-controlled-ledger" => {
        name: "Controlled Substance Ledger",
        description: "Printable supply ledger and witnessed counts for one client's controlled and tracked medications.",
        resource_key: "controlled_ledger",
        mode: "custom",
        format: "pdf",
      },
      "medication-administration-log" => {
        name: "Medication Administration Log",
        description: "Every recorded medication administration with outcome, timing, staff, witness, and voids.",
        resource_key: "medication_administration_log",
      },
      "missed-and-late-doses" => {
        name: "Missed and Late Doses",
        description: "Scheduled doses that were missed, not given, or recorded after their window, with review status.",
        resource_key: "missed_and_late_doses",
      },
      "prn-usage" => {
        name: "As-Needed Medication Usage",
        description: "As-needed doses given with reasons, follow-up timeliness, and effectiveness.",
        resource_key: "prn_usage",
      },
      "count-discrepancies" => {
        name: "Count Discrepancies",
        description: "Controlled substance count differences with explanations and resolutions.",
        resource_key: "count_discrepancies",
      },
      "medication-on-time-rate" => {
        name: "Medication On-Time Rate",
        description: "Per-employee scheduled doses recorded on time, late, and not given.",
        resource_key: "medication_on_time_rate",
      },
      "medication-notifications" => {
        name: "Medication Notifications",
        description: "Medication alerts sent, to whom, and how quickly they were acknowledged.",
        resource_key: "medication_notifications",
      },
      "client-face-sheet" => {
        name: "Client Face Sheet",
        description: "Printable one-page summary of a client's identity, allergies, diagnoses, medications, and staff.",
        resource_key: "client_face_sheet",
        mode: "custom",
        format: "pdf",
      },
      "client-health-passport" => {
        name: "Client Health Passport",
        description: "Printable health passport for one client: daily living support levels, home and attendant needs, and support notes.",
        resource_key: "client_health_passport",
        mode: "custom",
        format: "pdf",
      },
      "client-emergency-assistance-plan" => {
        name: "Client Emergency Assistance Plan",
        description: "Printable emergency assistance plan for one client.",
        resource_key: "client_emergency_assistance_plan",
        mode: "custom",
        format: "pdf",
      },
      "client-emergency-assistance-card" => {
        name: "Client Emergency Assistance Card",
        description: "Printable emergency action card for one client.",
        resource_key: "client_emergency_assistance_card",
        mode: "custom",
        format: "pdf",
      },
      "incident-log" => {
        name: "Incident Log",
        description: "Incidents in a date range with category, reporting times, and Title 17 notification timeliness.",
        resource_key: "incident_log",
      },
      "hospitalizations" => {
        name: "Hospitalizations",
        description: "Client hospital admissions with length of stay and linked incidents.",
        resource_key: "hospitalizations",
      },
      "sensitive-access-log" => {
        name: "Sensitive Access Log",
        description: "Who viewed or downloaded protected client information, and when.",
        resource_key: "sensitive_access_log",
      },
      "authentication-log" => {
        name: "Authentication Log",
        description: "Sign-ins, failures, password changes, and other account security events.",
        resource_key: "authentication_log",
      },
    }.freeze

    def self.attributes_for(slug)
      entry = DEFINITIONS.fetch(slug.to_s) {
        raise ArgumentError, "Unknown system report definition: #{slug}"
      }
      reportable = Reports::Catalog.fetch_reportable!(entry.fetch(:resource_key))
      columns = reportable.tabular? ? reportable.column_keys : []

      {
        mode: "list",
        format: "xlsx",
        columns: columns,
        default_filters: {},
        grouper_keys: [],
        aggregator_keys: [],
        category: reportable.category,
        system: true,
        created_by: nil,
      }.merge(entry)
    end

    def self.ensure!(slug)
      attributes = attributes_for(slug)
      definition = ReportDefinition.find_or_initialize_by(slug: slug.to_s)
      definition.assign_attributes(attributes)
      definition.save!
      definition
    end

    def self.ensure_all!
      DEFINITIONS.each_key { |slug| ensure!(slug) }
    end
  end
end
