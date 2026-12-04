# frozen_string_literal: true

module Reports
  module Resources
    class ActiveMedications < ClientsBase
      def self.key
        "active_medications"
      end

      def self.filters
        {
          "client_id" => { label: "Client", type: :client },
        }
      end

      def self.columns
        {
          "client_name" => { label: "Client", extractor: ->(prescription) { prescription.client.name } },
          "client_number" => { label: "Client Number", extractor: ->(prescription) { prescription.client.number } },
          "medication" => { label: "Medication", extractor: ->(prescription) { prescription.medication.name } },
          "generic_name" => { label: "Generic Name", extractor: ->(prescription) { prescription.medication.generic_name } },
          "dose" => { label: "Dose", extractor: ->(prescription) { dose_label(prescription.dosage) } },
          "frequency" => { label: "Frequency", extractor: ->(prescription) { frequency_label(prescription.dosage) } },
          "route" => {
            label: "Route",
            extractor: ->(prescription) { prescription.dosage.administration_method&.humanize },
          },
          "prescriber" => { label: "Prescriber", extractor: ->(prescription) { prescription.doctor.name } },
          "starts_on" => { label: "Start", type: :date, extractor: ->(prescription) { prescription.starts_at } },
          "ends_on" => { label: "End", type: :date, extractor: ->(prescription) { prescription.ends_at } },
        }
      end

      def self.dose_label(dosage)
        [dosage.amount&.to_s("F")&.delete_suffix(".0"), dosage.amount_unit].compact.join(" ")
      end

      def self.frequency_label(dosage)
        return "As needed" if dosage.freq_period_as_needed?

        [dosage.freq_amount&.to_s("F")&.delete_suffix(".0"), "per", dosage.freq_period].compact.join(" ")
      end

      def self.policy_scope(user)
        Prescription.active.where(client_id: active_clients(user).select(:id))
          .includes(:medication, :dosage, client: :person, doctor: :person)
      end

      def self.apply_filters(relation, filters)
        relation = relation.where(client_id: filters["client_id"]) if filters["client_id"]
        relation.to_a.sort_by { |prescription| [prescription.client.name.to_s.downcase, prescription.medication.name] }
      end
    end
  end
end
