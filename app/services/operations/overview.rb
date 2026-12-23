# frozen_string_literal: true

class Operations::Overview
  ON_CALL_WINDOW_DAYS = 7

  IncidentsSummary = Struct.new(:open_count, :awaiting_agency_count, keyword_init: true)
  OnCallSummary = Struct.new(:recent_count, :escalated_count, :window_start, :window_end, keyword_init: true)

  def initialize(user, today: Time.zone.today)
    @user = user
    @today = today
    @policy = Pundit.policy!(user, :operations)
  end

  def incidents
    return unless @policy.incidents?

    open_reports = IncidentReport.unfinalized
    IncidentsSummary.new(
      open_count: open_reports.count,
      awaiting_agency_count: open_reports.where(agency_notified_at: nil).count,
    )
  end

  def on_call
    return unless @policy.on_call?

    window_start = @today - (ON_CALL_WINDOW_DAYS - 1).days
    entries = Pundit.policy_scope!(@user, OnCall::LogEntry)
      .where(occurred_at: window_start.beginning_of_day..@today.end_of_day)
    OnCallSummary.new(
      recent_count: entries.count,
      escalated_count: entries.where.not(incident_report_id: nil).count,
      window_start: window_start,
      window_end: @today,
    )
  end

  def medications
    return unless @policy.medications?

    queues = Mar::OversightQueues.for(@user)
    { counts: queues.counts, caseload_only: queues.caseload_only }
  end
end
