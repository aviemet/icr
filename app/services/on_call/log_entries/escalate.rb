class OnCall::LogEntries::Escalate
  Result = Struct.new(:incident_report, :errors, keyword_init: true) do
    def success?
      errors.empty?
    end
  end

  def self.call(log_entry:, reporter:, reported_to:, client:)
    new(log_entry: log_entry, reporter: reporter, reported_to: reported_to, client: client).call
  end

  def initialize(log_entry:, reporter:, reported_to:, client:)
    @log_entry = log_entry
    @reporter = reporter
    @reported_to = reported_to
    @client = client
  end

  def call
    return Result.new(incident_report: @log_entry.incident_report, errors: []) if @log_entry.escalated?

    entry_clients = @log_entry.clients.to_a
    resolved_client = @client || (entry_clients.size == 1 ? entry_clients.first : nil)
    return Result.new(incident_report: nil, errors: ["Choose a client for this incident"]) if resolved_client.nil?
    return Result.new(incident_report: nil, errors: ["Choose who receives the incident report"]) if @reported_to.nil?
    return Result.new(incident_report: nil, errors: ["Your user needs an employee record to file an incident report"]) if @reporter.nil?
    return Result.new(incident_report: nil, errors: ["Choose an on-call eligible employee to receive the report"]) unless eligible_recipient?(@reported_to)

    incident_report = nil
    ActiveRecord::Base.transaction do
      incident_report = IncidentReport.create!(
        client: resolved_client,
        occurred_at: @log_entry.occurred_at,
        reported_at: Time.current,
        description: ActionController::Base.helpers.strip_tags(@log_entry.summary.to_s),
        reported_by: @reporter,
        reported_to: @reported_to,
      )
      @log_entry.clients << resolved_client unless @log_entry.clients.exists?(resolved_client.id)
      @log_entry.update!(incident_report: incident_report)
    end

    Result.new(incident_report: incident_report, errors: [])
  rescue ActiveRecord::RecordInvalid => e
    Result.new(incident_report: nil, errors: e.record.errors.full_messages)
  end

  private

  def eligible_recipient?(employee)
    OnCall::Schedule.new.eligible_employees.exists?(employee.id)
  end
end
