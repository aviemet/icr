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
          "scheduled_times" => { label: "Scheduled Times", extractor: ->(prescription) { scheduled_times_label(prescription) } },
          "administration_mode" => {
            label: "Administration",
            extractor: ->(prescription) { prescription.administration_mode&.humanize },
          },
          "prn" => { label: "As Needed", type: :boolean, extractor: ->(prescription) { prescription.prn? } },
          "prn_indication" => { label: "As-Needed Indication", extractor: ->(prescription) { prescription.prn_indication } },
          "controlled" => {
            label: "Controlled Schedule",
            extractor: ->(prescription) { prescription.controlled_schedule&.upcase },
          },
          "on_hand" => {
            label: "On Hand",
            type: :number,
            extractor: ->(prescription) { prescription.track_inventory ? prescription.on_hand.to_f : nil },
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

      def self.scheduled_times_label(prescription)
        schedule = prescription.current_schedule
        return if schedule.nil? || prescription.prn?

        schedule.times_of_day.map { |clock| Mar.wall_clock(clock) }.join(", ")
      end

      def self.policy_scope(user)
        Prescription.active.where(discontinued_at: nil).where(client_id: active_clients(user).select(:id))
          .includes(:medication, :dosage, :mar_schedules, client: :person, doctor: :person)
      end

      def self.apply_filters(relation, filters)
        relation = relation.where(client_id: filters["client_id"]) if filters["client_id"]
        relation.to_a.sort_by { |prescription| [prescription.client.name.to_s.downcase, prescription.medication.name] }
      end
    end
  end
end
