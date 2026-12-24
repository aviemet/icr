# frozen_string_literal: true

module Shifts
  class SchedulingNotices
    Result = Struct.new(:alerts, :requires_explanation, keyword_init: true)

    def self.preview(**attrs)
      new(**attrs).preview
    end

    def self.gap_alerts(**attrs)
      new(**attrs).gap_alerts
    end

    def self.gate!(**attrs)
      new(**attrs).gate!
    end

    def self.record!(shift:, explanation:, created_by:, alerts: nil)
      new(
        employee_id: shift.employee_id,
        starts_at: shift.starts_at,
        ends_at: shift.ends_at,
        service_type_id: shift.service_type_id,
        client_ids: shift.calendar_event&.clients&.map(&:id),
        exclude_event_id: shift.calendar_event_id,
        exclude_shift_id: shift.id,
        ihss: shift.ihss,
        ihss_hours: nil,
      ).record!(shift: shift, explanation: explanation, created_by: created_by, alerts: alerts)
    end

    def initialize(
      employee_id:,
      starts_at:,
      ends_at:,
      service_type_id: nil,
      client_ids: [],
      exclude_event_id: nil,
      exclude_shift_id: nil,
      scheduling_explanation: nil,
      ihss: false,
      ihss_hours: nil
    )
      @employee_id = employee_id
      @starts_at = Calendar::Recurring::OccurrenceTime.parse(starts_at)
      @ends_at = Calendar::Recurring::OccurrenceTime.parse(ends_at)
      @service_type_id = service_type_id
      @client_ids = Array(client_ids)
      @exclude_event_id = exclude_event_id
      @exclude_shift_id = exclude_shift_id
      @scheduling_explanation = scheduling_explanation.to_s.strip.presence
      @ihss = ActiveModel::Type::Boolean.new.cast(ihss)
      @ihss_hours = ihss_hours
    end

    def preview
      alerts = collect_alerts
      Result.new(alerts: alerts, requires_explanation: overtime_alerts?(alerts))
    end

    def gap_alerts
      Shifts::ConsecutiveGap.call(
        employee_id: employee_id,
        starts_at: starts_at,
        ends_at: ends_at,
        client_ids: client_ids,
        exclude_event_id: exclude_event_id,
      ).map { |warning| serialize_gap(warning) }
    end

    def gate!
      result = preview
      return result unless result.requires_explanation
      return result if scheduling_explanation.present?

      raise GateError, I18n.t("shifts.scheduling_notices.explanation_required")
    end

    def record!(shift:, explanation:, created_by:, alerts: nil)
      alerts ||= collect_alerts
      return if alerts.empty?

      kinds = alerts.map { |alert| alert[:kind] || alert.try(:kind) }.uniq
      gap = alerts.find { |alert| (alert[:kind] || alert.try(:kind)) == "gap" }
      overtime = alerts.find { |alert| (alert[:kind] || alert.try(:kind)) == "overtime" }

      notice = ShiftSchedulingNotice.find_or_initialize_by(shift_id: shift.id)
      was_new_ot = notice.new_record? || notice.kinds.exclude?("overtime")
      notice.assign_attributes(
        kinds: kinds,
        explanation: explanation.to_s.strip,
        gap_minutes: gap_value(gap, :gap_minutes),
        overtime_hours: gap_value(overtime, :overtime_hours),
        double_time_hours: gap_value(overtime, :double_time_hours),
        created_by: created_by,
      )
      if kinds.include?("overtime") && (was_new_ot || notice.acknowledged_at.present?)
        notice.acknowledged_at = nil
        notice.acknowledged_by_id = nil
      end
      notice.save!

      publish_notice!(notice, shift)
      notice
    end

    class GateError < StandardError; end

    private

    attr_reader :employee_id, :starts_at, :ends_at, :service_type_id, :client_ids,
      :exclude_event_id, :exclude_shift_id, :scheduling_explanation, :ihss, :ihss_hours

    def overtime_alerts?(alerts)
      alerts.any? { |alert| (alert[:kind] || alert.try(:kind)) == "overtime" }
    end

    def collect_alerts
      alerts = gap_alerts
      overtime = Shifts::OvertimeImpact.call(
        employee_id: employee_id,
        starts_at: starts_at,
        ends_at: ends_at,
        service_type_id: service_type_id,
        client_ids: client_ids,
        exclude_shift_id: exclude_shift_id,
        ihss: ihss,
        ihss_hours: ihss_hours,
      )
      alerts << serialize_overtime(overtime) if overtime
      alerts
    end

    def serialize_gap(warning)
      {
        kind: "gap",
        gap_minutes: warning.gap_minutes,
        neighbor_starts_at: warning.neighbor_starts_at,
        neighbor_ends_at: warning.neighbor_ends_at,
        neighbor_client_names: warning.neighbor_client_names,
        position: warning.position,
      }
    end

    def serialize_overtime(warning)
      {
        kind: "overtime",
        overtime_hours: warning.overtime_hours,
        double_time_hours: warning.double_time_hours,
        baseline_overtime_hours: warning.baseline_overtime_hours,
        baseline_double_time_hours: warning.baseline_double_time_hours,
        explanation: warning.explanation,
      }
    end

    def gap_value(alert, key)
      return if alert.blank?

      alert.is_a?(Hash) ? alert[key] : alert.public_send(key)
    end

    def publish_notice!(notice, shift)
      attendant = shift.employee
      event = shift.calendar_event
      clients = event&.clients.to_a
      client = clients.first
      url_helpers = Rails.application.routes.url_helpers
      schedule_url = client ? url_helpers.schedule_client_url(client, **url_options) : nil

      Notifications::Publish.call(
        rule: "scheduling_alert",
        context: { clients:, employee: attendant },
        kind: "scheduling_alert",
        severity: notice.kinds.include?("overtime") ? "warning" : "info",
        title: I18n.t(
          "schedule_mailer.scheduling_alert.subject",
          attendant: attendant&.name,
          kinds: notice.kinds.map { |kind| I18n.t("schedule_mailer.scheduling_alert.kinds.#{kind}") }.to_sentence,
        ),
        body: notice.explanation.presence,
        href: client ? url_helpers.schedule_client_path(client) : nil,
        subject: notice,
        dedupe_key: "scheduling_alert_#{notice.id}_#{notice.updated_at.to_i}",
        mailer: ->(notification) {
          ScheduleMailer.with(
            user: notification.user,
            attendant_name: attendant&.name,
            shift_window: window_label(event),
            alert_kinds: notice.kinds,
            explanation: notice.explanation,
            schedule_url: schedule_url,
            client_names: clients.map(&:name),
          ).scheduling_alert
        },
      )
    end

    def window_label(event)
      return "" if event.blank? || event.starts_at.blank? || event.ends_at.blank?

      [
        Formatters.datetime_long(event.starts_at),
        Formatters.datetime_long(event.ends_at),
      ].join(" - ")
    end

    def url_options
      options = ActionMailer::Base.default_url_options.dup
      options[:host] ||= "localhost"
      options[:protocol] ||= "http"
      options
    end
  end
end
