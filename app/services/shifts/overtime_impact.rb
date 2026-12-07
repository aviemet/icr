# frozen_string_literal: true

class Shifts::OvertimeImpact
  Warning = Struct.new(
    :kind,
    :overtime_hours,
    :double_time_hours,
    :baseline_overtime_hours,
    :baseline_double_time_hours,
    :explanation,
    keyword_init: true,
  )

  def self.call(
    employee_id:,
    starts_at:,
    ends_at:,
    service_type_id: nil,
    client_ids: [],
    exclude_shift_id: nil
  )
    new(
      employee_id: employee_id,
      starts_at: starts_at,
      ends_at: ends_at,
      service_type_id: service_type_id,
      client_ids: client_ids,
      exclude_shift_id: exclude_shift_id,
    ).call
  end

  def initialize(employee_id:, starts_at:, ends_at:, service_type_id:, client_ids:, exclude_shift_id:)
    @employee_id = employee_id
    @starts_at = starts_at
    @ends_at = ends_at
    @service_type_id = service_type_id
    @client_ids = Array(client_ids)
    @exclude_shift_id = exclude_shift_id
  end

  def call
    return if !Setting.schedule_overtime_alerts_enabled
    return if employee_id.blank? || starts_at.blank? || ends_at.blank?

    pay_period = covering_pay_period
    return if pay_period.blank?

    baseline_analysis = analysis_for(pay_period, collector: FilterExcluded.new(exclude_shift_id: exclude_shift_id))
    projected_analysis = analysis_for(
      pay_period,
      collector: WithDraft.new(draft: draft_interval, exclude_shift_id: exclude_shift_id),
    )
    baseline = totals_for(baseline_analysis)
    projected = totals_for(projected_analysis)

    overtime_delta = projected[:ot_hours] - baseline[:ot_hours]
    double_time_delta = projected[:double_time_hours] - baseline[:double_time_hours]
    return if overtime_delta <= 0 && double_time_delta <= 0

    Warning.new(
      kind: "overtime",
      overtime_hours: overtime_delta.round(2),
      double_time_hours: double_time_delta.round(2),
      baseline_overtime_hours: baseline[:ot_hours],
      baseline_double_time_hours: baseline[:double_time_hours],
      explanation: Payroll::Hours::OvertimeExplainer.call(
        baseline: baseline_analysis,
        projected: projected_analysis,
        pay_period: pay_period,
      ),
    )
  end

  private

  attr_reader :employee_id, :starts_at, :ends_at, :service_type_id, :client_ids, :exclude_shift_id

  class FilterExcluded < Payroll::WorkIntervalCollectors::ScheduledShifts
    def initialize(exclude_shift_id:)
      super()
      @exclude_shift_id = exclude_shift_id.presence&.to_s
    end

    def intervals_for(**kwargs)
      intervals = super
      return intervals if @exclude_shift_id.blank?

      intervals.reject { |interval| matches_excluded?(interval.id) }
    end

    def matches_excluded?(interval_id)
      value = interval_id.to_s
      value == @exclude_shift_id || value.start_with?("#{@exclude_shift_id}:")
    end
  end

  class WithDraft < FilterExcluded
    def initialize(draft:, exclude_shift_id: nil)
      super(exclude_shift_id: exclude_shift_id)
      @draft = draft
    end

    def intervals_for(**kwargs)
      super + [@draft]
    end
  end

  def covering_pay_period
    period_start, period_end = Payroll::Period.period_dates(starts_at.to_date)
    PayPeriod.for_period_dates(period_start, period_end)
  end

  def draft_interval
    service_type = ServiceType.find_by(id: service_type_id)
    Payroll::WorkInterval.new(
      id: "draft-#{employee_id}-#{starts_at.to_i}",
      employee_id: employee_id,
      starts_at: starts_at,
      ends_at: ends_at,
      category: service_type,
      ihss: false,
      client_ids: client_ids,
      leave_kind: TimeOff::LeaveKind.from_slug(service_type&.slug),
    )
  end

  def analysis_for(pay_period, collector:)
    Payroll::Hours::Engine.analyze(pay_period, [employee_id], collector: collector)[employee_id.to_s]
  end

  def totals_for(analysis)
    return { ot_hours: 0.0, double_time_hours: 0.0 } if analysis.blank?

    { ot_hours: analysis.report.ot_hours.to_f, double_time_hours: analysis.report.double_time_hours.to_f }
  end
end
