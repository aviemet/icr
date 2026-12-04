# frozen_string_literal: true

module Alerts
  module Sources
    class TwoFactor
      DEADLINE_FORMAT = "%-I:%M %p on %B %-d, %Y"

      def self.call(user)
        new(user).call
      end

      def initialize(user)
        @user = user
      end

      def call
        return [] unless Auth::TwoFactor.must_enroll?(user)

        [
          Alerts::Alert.new(
            key: "two_factor_enrollment",
            severity: "critical",
            message: message,
            href: Rails.application.routes.url_helpers.settings_user_security_path,
          ),
        ]
      end

      private

      attr_reader :user

      def message
        deadline = Auth::TwoFactor.grace_ends_at(user)
        return I18n.t("alerts.two_factor.pending") unless deadline

        I18n.t("alerts.two_factor.deadline", deadline: deadline.in_time_zone(user.time_zone).strftime(DEADLINE_FORMAT))
      end
    end
  end
end
