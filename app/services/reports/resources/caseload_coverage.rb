# frozen_string_literal: true

module Reports
  module Resources
    class CaseloadCoverage < ClientsBase
      Row = Data.define(:client, :attendants, :backups) do
        def needs_backup?
          backups.empty?
        end
      end

      def self.key
        "caseload_coverage"
      end

      def self.filters
        {
          "needs_backup_only" => { label: "Only clients without a backup", type: :boolean, default: false },
        }
      end

      def self.columns
        {
          "client_name" => { label: "Client", extractor: ->(row) { row.client.name } },
          "client_number" => { label: "Client Number", extractor: ->(row) { row.client.number } },
          "current_manager" => { label: "Manager", extractor: ->(row) { row.client.current_manager&.name } },
          "attendants" => { label: "Attendants", extractor: ->(row) { names(row.attendants) } },
          "attendant_count" => {
            label: "Attendant Count",
            type: :number,
            total: true,
            extractor: ->(row) { row.attendants.size },
          },
          "backups" => { label: "Backups", extractor: ->(row) { names(row.backups) } },
          "backup_count" => { label: "Backup Count", type: :number, total: true, extractor: ->(row) { row.backups.size } },
          "needs_backup" => { label: "Needs Backup", type: :boolean, extractor: ->(row) { row.needs_backup? } },
        }
      end

      def self.names(employees)
        employees.map(&:name).sort.join(", ")
      end

      def self.records(user, filters)
        clients = active_clients(user).includes(:person, current_manager: :person).to_a
        assignments = ClientsAttendant.current
          .where(client_id: clients.map(&:id))
          .joins(:attendant).merge(Employee.actively_employed)
          .includes(attendant: :person)
          .group_by(&:client_id)

        rows = clients.map do |client|
          client_assignments = assignments.fetch(client.id, [])
          Row.new(
            client: client,
            attendants: client_assignments.select(&:role_attendant?).map(&:attendant),
            backups: client_assignments.select(&:role_backup?).map(&:attendant),
          )
        end
        rows = rows.select(&:needs_backup?) if filters.fetch("needs_backup_only")
        rows.sort_by { |row| row.client.name.to_s.downcase }
      end
    end
  end
end
