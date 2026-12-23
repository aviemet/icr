class Mar::FileIncident
  INCIDENT_TYPE = "injury_medication_error".freeze

  Result = Struct.new(:incident_report, :errors, keyword_init: true) do
    def success?
      errors.empty?
    end
  end

  def self.call(...)
    new(...).call
  end

  def initialize(source:, reporter:)
    @source = source
    @reporter = reporter
  end

  def call
    return Result.new(incident_report: source.incident_report, errors: []) if source.incident_report.present?
    return Result.new(incident_report: nil, errors: [I18n.t("medications.gate.no_employee")]) if reporter.nil?

    incident_report = nil
    ActiveRecord::Base.transaction do
      incident_report = IncidentReport.create!(
        client:,
        report_type: "fir",
        occurred_at:,
        reported_at: Time.current,
        incident_types: [INCIDENT_TYPE],
        fir_category: "medication_error",
        medication_name:,
        med_error_type:,
        description:,
        reported_by: reporter,
        reported_to: client.current_manager || Employees::DirectorRoster.call.first || reporter,
      )
      source.update!(incident_report:)
    end
    Result.new(incident_report:, errors: [])
  rescue ActiveRecord::RecordInvalid => e
    Result.new(incident_report: nil, errors: e.record.errors.full_messages)
  end

  private

  attr_reader :source, :reporter

  def client
    source.is_a?(Mar::Dose) ? source.client : source.count.client
  end

  def occurred_at
    source.is_a?(Mar::Dose) ? source.due_at : source.count.occurred_at
  end

  def medication_name
    source.prescription.medication&.name
  end

  def med_error_type
    source.is_a?(Mar::Dose) ? "missed_dose" : "count_discrepancy"
  end

  def description
    if source.is_a?(Mar::Dose)
      I18n.t(
        "medications.incident.missed_description",
        medication: medication_name,
        due_at: Mar.day_and_clock(source.due_at),
        status: source.status.humanize.downcase,
      )
    else
      I18n.t(
        "medications.incident.discrepancy_description",
        medication: medication_name,
        counted_at: Mar.day_and_clock(source.count.occurred_at),
        expected: source.expected.to_s("F"),
        counted: source.counted.to_s("F"),
        explanation: source.explanation,
      )
    end
  end
end
