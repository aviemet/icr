# frozen_string_literal: true

module Alerts
  module Sources
    class ApprovedTimeOff
      def self.call(user)
        new(user).call
      end

      def initialize(user)
        @user = user
      end

      def call
        employee = user&.person&.employee
        return [] unless employee

        href = Rails.application.routes.url_helpers.time_off_requests_path
        TimeOff::Request.approved
          .where(employee_id: employee.id)
          .where(ends_at: Time.zone.now.beginning_of_day..)
          .order(:starts_at)
          .limit(50)
          .map { |request|
            Alerts::Alert.new(
              key: "time_off_approved_#{request.id}",
              severity: "info",
              message: I18n.t(
                "alerts.time_off.approved",
                kind: kind_label(request),
                starts_on: Formatters.day(request.starts_at),
              ),
              href: href,
            )
          }
      end

      private

      attr_reader :user

      def kind_label(request)
        if request.sick?
          I18n.t("views.time_off.index.kind_sick")
        else
          I18n.t("views.time_off.index.kind_pto")
        end
      end
    end
  end
end
