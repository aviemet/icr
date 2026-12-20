# frozen_string_literal: true

module Alerts
  module Sources
    class StoredNotifications
      def self.call(user)
        new(user).call
      end

      def initialize(user)
        @user = user
      end

      def call
        href = Rails.application.routes.url_helpers.notifications_path

        Notification.where(user:).needing_attention.newest_first.limit(50).map { |notification|
          Alerts::Alert.new(
            key: "notification_#{notification.id}",
            severity: notification.severity,
            message: notification.title,
            href:,
          )
        }
      end

      private

      attr_reader :user
    end
  end
end
