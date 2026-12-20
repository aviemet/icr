# frozen_string_literal: true

module Reports
  module Custom
    class Registry
      GENERATORS = {
        "client_face_sheet" => Reports::Custom::ClientFaceSheet,
        "client_health_passport" => Reports::Custom::ClientHealthPassport,
        "client_emergency_assistance_plan" => Reports::Custom::ClientEmergencyAssistancePlan,
        "client_emergency_assistance_card" => Reports::Custom::ClientEmergencyAssistanceCard,
        "mar_monthly" => Reports::Custom::MarMonthly,
        "controlled_ledger" => Reports::Custom::ControlledLedger,
      }.freeze

      def self.generator_keys
        GENERATORS.keys
      end

      def self.generator(key)
        GENERATORS[key.to_s]
      end

      def self.registered?(key)
        GENERATORS.key?(key.to_s)
      end

      def self.fetch!(key)
        generator(key) || raise(ArgumentError, "Unknown custom report generator: #{key}")
      end
    end
  end
end
