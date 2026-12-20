# frozen_string_literal: true

module Reports
  module Resources
    class PeopleBase < Base
      WITHIN_DAYS_FILTER = { label: "Expiring within days", type: :integer, default: 30, min: 1 }.freeze
      INCLUDE_EXPIRED_FILTER = { label: "Include expired", type: :boolean, default: true }.freeze

      def self.category
        "people"
      end

      def self.authorized?(user)
        Pundit.policy!(user, Employee).directory?
      end

      def self.employee_scope(user)
        return ::Employee.where(id: own_employee_id(user)) if own_scope?(user)

        Pundit.policy_scope!(user, Employee)
      end

      def self.expiring_window(relation, column, filters)
        end_date = Date.current + filters.fetch("within_days").days
        relation = relation.where.not(column => nil).order(column)
        return relation.where(column => ..end_date) if filters.fetch("include_expired")

        relation.where(column => Date.current..end_date)
      end

      def self.expiration_status(expires_on)
        return "Expired" if expires_on < Date.current
        return "Expiring soon" if expires_on <= Date.current + 30.days

        "Valid"
      end

      def self.sort_by_name(records, &employee_for)
        records.sort_by { |record| employee_for.call(record).name.to_s.downcase }
      end
    end
  end
end
