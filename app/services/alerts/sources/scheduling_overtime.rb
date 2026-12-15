# frozen_string_literal: true

module Alerts
  module Sources
    class SchedulingOvertime
      def self.call(user)
        new(user).call
      end

      def initialize(user)
        @user = user
      end

      def call
        return [] unless user&.admin?

        ShiftSchedulingNotice.unacknowledged_overtime.includes(shift: [{ employee: :person }, { calendar_event: :clients }]).map { |notice|
          Alerts::Alert.new(
            key: "scheduling_overtime_#{notice.id}",
            severity: "warning",
            message: message_for(notice),
            href: Rails.application.routes.url_helpers.acknowledge_shift_scheduling_notice_path(notice),
          )
        }
      end

      private

      attr_reader :user

      def message_for(notice)
        attendant = notice.shift.employee&.name || I18n.t("alerts.scheduling_overtime.unknown_attendant")
        window = notice.shift.calendar_event
        I18n.t(
          "alerts.scheduling_overtime.message",
          attendant: attendant,
          window: window_label(window),
        )
      end

      def window_label(event)
        return "" if event.blank? || event.starts_at.blank?

        Formatters.datetime_long(event.starts_at)
      end
    end
  end
end
