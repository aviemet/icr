# frozen_string_literal: true

module Reports
  module Resources
    class MedicationsBase < Base
      def self.category
        "medications"
      end

      def self.phi?
        true
      end

      def self.authorized?(user)
        Flipper.enabled?(:medication_administration, user) && Pundit.policy!(user, Mar::Administration).oversee?
      end

      def self.visible_client_ids(user)
        Mar::Access.clients(user).select(:id)
      end

      def self.bounds(filters)
        range = filters.fetch("date_range")
        zone = Mar.time_zone
        [range.begin.in_time_zone(zone).beginning_of_day, range.end.in_time_zone(zone).end_of_day]
      end

      def self.medication_name(prescription)
        prescription&.medication&.name
      end

      def self.dose_label(prescription)
        dosage = prescription&.dosage
        return if dosage.nil?

        [dosage.amount&.to_s("F")&.delete_suffix(".0"), dosage.amount_unit].compact.join(" ").presence
      end

      def self.minutes_between(from, to)
        return if from.nil? || to.nil?

        ((to - from) / 1.minute).round
      end
    end
  end
end
