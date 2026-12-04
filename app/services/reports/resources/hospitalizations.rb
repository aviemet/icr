# frozen_string_literal: true

module Reports
  module Resources
    class Hospitalizations < ClientsBase
      def self.key
        "hospitalizations"
      end

      def self.category
        "incidents"
      end

      def self.filters
        {
          "date_range" => { label: "Admitted between", type: :date_range, default: :year_to_date },
          "client_id" => { label: "Client", type: :client },
        }
      end

      def self.columns
        {
          "client_name" => { label: "Client", extractor: ->(visit) { visit.client.name } },
          "client_number" => { label: "Client Number", extractor: ->(visit) { visit.client.number } },
          "hospital_name" => { label: "Hospital", extractor: ->(visit) { visit.hospital_name } },
          "admitted_at" => { label: "Admitted", type: :datetime, extractor: ->(visit) { visit.admitted_at } },
          "discharged_at" => { label: "Discharged", type: :datetime, extractor: ->(visit) { visit.discharged_at } },
          "length_of_stay" => {
            label: "Length of Stay (Days)",
            type: :number,
            total: true,
            extractor: ->(visit) { length_of_stay(visit) },
          },
          "reason" => { label: "Reason", extractor: ->(visit) { visit.reason } },
          "doctor" => { label: "Doctor", extractor: ->(visit) { visit.doctor&.name } },
          "incident_occurred_at" => {
            label: "Linked Incident",
            type: :datetime,
            extractor: ->(visit) { visit.incident_report&.occurred_at },
          },
        }
      end

      def self.length_of_stay(visit)
        return if visit.admitted_at.nil? || visit.discharged_at.nil?

        (local_date(visit.discharged_at) - local_date(visit.admitted_at)).to_i
      end

      def self.policy_scope(user)
        Client::HospitalVisit.where(client_id: client_scope(user).select(:id))
          .includes(:incident_report, client: :person, doctor: :person)
      end

      def self.apply_filters(relation, filters)
        range_start, range_end = ShiftOccurrenceWindow.bounds(filters.fetch("date_range"))
        relation = relation.where(admitted_at: range_start..range_end).order(:admitted_at)
        relation = relation.where(client_id: filters["client_id"]) if filters["client_id"]
        relation
      end
    end
  end
end
