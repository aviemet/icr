# frozen_string_literal: true

module Reports
  module Resources
    class IhssMonthlyUtilization < PayrollBase
      Row = Data.define(:client, :month, :usage) do
        def utilization_percent
          authorized = usage[:authorized].to_f
          return nil unless authorized.positive?

          (usage[:used].to_f / authorized * 100).round(1)
        end
      end

      def self.key
        "ihss_monthly_utilization"
      end

      def self.category
        "ihss"
      end

      def self.phi?
        true
      end

      def self.filters
        {
          "date_range" => { label: "Months", type: :date_range, default: :previous_month },
          "client_id" => { label: "Client", type: :client },
        }
      end

      def self.columns
        {
          "client_name" => { label: "Client", extractor: ->(row) { row.client.name } },
          "client_number" => { label: "Client Number", extractor: ->(row) { row.client.number } },
          "month" => { label: "Month", extractor: ->(row) { row.month } },
          "authorized" => usage_column("Authorized", :authorized),
          "used" => usage_column("Used", :used),
          "remaining" => usage_column("Remaining", :remaining),
          "unmet" => usage_column("Unmet Requests", :unmet),
          "utilization_percent" => {
            label: "Utilization %",
            type: :number,
            extractor: ->(row) { row.utilization_percent },
          },
        }
      end

      def self.usage_column(label, key)
        { label: label, type: :hours, total: true, extractor: ->(row) { row.usage[key].to_f } }
      end

      def self.records(user, filters)
        clients = authorized_clients(user, filters)
        return [] if clients.empty?

        date_range = filters.fetch("date_range")
        range_start = date_range.begin.in_time_zone.beginning_of_day
        range_end = (date_range.end + 1.day).in_time_zone.beginning_of_day
        months = Payroll::IhssLedger.months_between(range_start, range_end)
        ledger = Payroll::IhssLedger.call(client_ids: clients.map(&:id), range_start: range_start, range_end: range_end)

        clients.flat_map do |client|
          months.map do |month|
            usage = ledger.month_usage.dig(client.id.to_s, month) ||
              Payroll::IhssLedger.empty_usage(client.ihss_authorized_hours)
            Row.new(client: client, month: month, usage: usage)
          end
        end
      end

      def self.authorized_clients(user, filters)
        clients = Pundit.policy_scope!(user, Client).where("clients.ihss_authorized_hours > 0").includes(:person)
        clients = clients.where(id: filters["client_id"]) if filters["client_id"]
        clients.to_a.sort_by { |client| client.name.to_s.downcase }
      end
    end
  end
end
