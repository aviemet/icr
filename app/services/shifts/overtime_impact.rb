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
    exclude_shift_id: nil,
    ihss: false,
    ihss_hours: nil
  )
    new(
      employee_id: employee_id,
      starts_at: starts_at,
      ends_at: ends_at,
      service_type_id: service_type_id,
      client_ids: client_ids,
      exclude_shift_id: exclude_shift_id,
      ihss: ihss,
      ihss_hours: ihss_hours,
    ).call
  end

  def self.warnings_for_drafts(drafts)
    return [] if !Setting.schedule_overtime_alerts_enabled

    Array(drafts).group_by { |draft| draft[:employee_id].to_s }.flat_map do |employee_id, employee_drafts|
      next [] if employee_id.blank?

      covering_pay_periods(employee_drafts).filter_map do |pay_period|
        warning = new(
          employee_id: employee_id,
          starts_at: employee_drafts.first[:starts_at],
          ends_at: employee_drafts.first[:ends_at],
          drafts: employee_drafts,
          pay_period: pay_period,
        ).call
        next if warning.blank?

        warning
      end
    end
  end

  def self.covering_pay_periods(drafts)
    Array(drafts).filter_map do |draft|
      starts_at = draft[:starts_at]
      next if starts_at.blank?

      period_start, period_end = Payroll::Period.period_dates(starts_at.to_date)
      PayPeriod.for_period_dates(period_start, period_end)
    end.uniq
  end
  private_class_method :covering_pay_periods

  def initialize(
    employee_id:,
    starts_at:,
    ends_at:,
    service_type_id: nil,
    client_ids: [],
    exclude_shift_id: nil,
    ihss: false,
    ihss_hours: nil,
    drafts: nil,
    pay_period: nil
  )
    @employee_id = employee_id
    @starts_at = starts_at
    @ends_at = ends_at
    @service_type_id = service_type_id
    @client_ids = Array(client_ids)
    @exclude_shift_id = exclude_shift_id
    @ihss = ihss
    @ihss_hours = ihss_hours
    @drafts = Array(drafts).presence
    @pay_period = pay_period
  end

  def call
    return if !Setting.schedule_overtime_alerts_enabled
    return if employee_id.blank? || starts_at.blank? || ends_at.blank?

    pay_period = @pay_period || covering_pay_period
    return if pay_period.blank?

    baseline_analysis = analysis_for(pay_period, collector: FilterExcluded.new(exclude_shift_id: exclude_shift_id))
    projected_analysis = analysis_for(
      pay_period,
      collector: WithDraft.new(drafts: draft_intervals, exclude_shift_id: exclude_shift_id),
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

  attr_reader :employee_id, :starts_at, :ends_at, :service_type_id, :client_ids, :exclude_shift_id, :ihss, :ihss_hours, :drafts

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
    def initialize(drafts:, exclude_shift_id: nil)
      super(exclude_shift_id: exclude_shift_id)
      @drafts = Array(drafts)
    end

    def intervals_for(**kwargs)
      super + @drafts
    end
  end

  def covering_pay_period
    period_start, period_end = Payroll::Period.period_dates(starts_at.to_date)
    PayPeriod.for_period_dates(period_start, period_end)
  end

  def draft_intervals
    source = drafts.presence || [{
      starts_at: starts_at,
      ends_at: ends_at,
      service_type_id: service_type_id,
      client_ids: client_ids,
      ihss: ihss,
      ihss_hours: ihss_hours,
    }]

    source.map.with_index do |draft, index|
      service_type = ServiceType.find_by(id: draft[:service_type_id])
      draft_start = draft[:starts_at]
      Payroll::WorkInterval.new(
        id: "draft-#{employee_id}-#{draft_start.to_i}-#{index}",
        employee_id: employee_id,
        starts_at: draft_start,
        ends_at: draft[:ends_at],
        service_type: service_type,
        ihss: ActiveModel::Type::Boolean.new.cast(draft.fetch(:ihss, false)),
        ihss_hours: draft[:ihss_hours],
        client_ids: Array(draft[:client_ids]),
        leave_kind: TimeOff::LeaveKind.from_slug(service_type&.slug),
      )
    end
  end

  def analysis_for(pay_period, collector:)
    Payroll::Hours::Engine.analyze(pay_period, [employee_id], collector: collector)[employee_id.to_s]
  end

  def totals_for(analysis)
    return { ot_hours: 0.0, double_time_hours: 0.0 } if analysis.blank?

    { ot_hours: analysis.report.ot_hours.to_f, double_time_hours: analysis.report.double_time_hours.to_f }
  end
end
