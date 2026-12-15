# frozen_string_literal: true

module Alerts
  module Sources
    class PendingTimeOff
      def self.call(user)
        new(user).call
      end

      def initialize(user)
        @user = user
      end

      def call
        employee = user&.person&.employee
        return [] unless employee

        policy = TimeOff::RequestPolicy.new(user, TimeOff::Request)
        return [] unless policy.approve?

        requests = pending_requests(employee, policy)
        href = Rails.application.routes.url_helpers.pending_time_off_requests_path

        requests.map { |request|
          Alerts::Alert.new(
            key: "time_off_pending_#{request.id}",
            severity: "warning",
            message: I18n.t(
              "alerts.time_off.pending",
              employee: request.employee.name,
              starts_on: Formatters.day(request.starts_at),
            ),
            href: href,
          )
        }
      end

      private

      attr_reader :user

      def pending_requests(employee, policy)
        scope = TimeOff::Request.pending.includes(employee: :person)
        if policy.org_wide_queue?
          scope.order(:starts_at).limit(50)
        else
          scope.merge(TimeOff::Request.pending_for_manager(employee)).order(:starts_at).limit(50)
        end
      end
    end
  end
end
