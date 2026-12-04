# frozen_string_literal: true

module Reports
  module Resources
    class AuditBase < Base
      def self.category
        "audit"
      end

      def self.authorized?(user)
        Pundit.policy!(user, :admin_security).show?
      end

      def self.user_label(user)
        user.person&.name.presence || user.email
      end

      def self.date_window(relation, filters)
        range_start, range_end = ShiftOccurrenceWindow.bounds(filters.fetch("date_range"))
        relation.where(created_at: range_start..range_end).order(created_at: :desc)
      end
    end
  end
end
