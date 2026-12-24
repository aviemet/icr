# frozen_string_literal: true

module Reports
  class Catalog
    RESOURCES = [
      Reports::Resources::PayrollHoursSummary,
      Reports::Resources::OvertimeDetail,
      Reports::Resources::TimesheetApprovalStatus,
      Reports::Resources::ShiftDetailLog,
      Reports::Resources::ServiceNoteStatus,
      Reports::Resources::ServiceNoteDetail,
      Reports::Resources::OpenShifts,
      Reports::Resources::MileageLog,
      Reports::Resources::TimeOffRequests,
      Reports::Resources::IhssMonthlyUtilization,
      Reports::Resources::IhssHoursByProvider,
      Reports::Resources::ServiceHoursByClient,
      Reports::Resources::EmployeeRoster,
      Reports::Resources::EmployeeCredential,
      Reports::Resources::HealthClearanceExpiration,
      Reports::Resources::EmployeeIdentificationExpiration,
      Reports::Resources::RequirementCompliance,
      Reports::Resources::TrainingCompletion,
      Reports::Resources::HiresAndSeparations,
      Reports::Resources::ApplicantPipeline,
      Reports::Resources::ClientRoster,
      Reports::Resources::ClientEmergencyContacts,
      Reports::Resources::IppReviewDue,
      Reports::Resources::CaseloadCoverage,
      Reports::Resources::ActiveMedications,
      Reports::Resources::MedicationAdministrationLog,
      Reports::Resources::MissedAndLateDoses,
      Reports::Resources::PrnUsage,
      Reports::Resources::CountDiscrepancies,
      Reports::Resources::MedicationOnTimeRate,
      Reports::Resources::MedicationNotifications,
      Reports::Resources::IncidentLog,
      Reports::Resources::Hospitalizations,
      Reports::Resources::SensitiveAccessLog,
      Reports::Resources::AuthenticationLog,
    ].index_by(&:key).freeze

    def self.resource_keys
      RESOURCES.keys
    end

    def self.resource(key)
      RESOURCES[key.to_s]
    end

    def self.fetch!(key)
      resource(key) || raise(ArgumentError, "Unknown reportable resource: #{key}")
    end

    def self.reportable(key)
      resource(key) || Custom::Registry.generator(key)
    end

    def self.fetch_reportable!(key)
      reportable(key) || raise(ArgumentError, "Unknown reportable resource: #{key}")
    end
  end
end
