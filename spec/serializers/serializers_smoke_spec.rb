# frozen_string_literal: true

require "rails_helper"

VIEW_NAMES = %w[Show Index Edit FormData Persisted Options Spotlight Public InertiaShare].freeze

# Serializers whose name does not lead to a model: PORO payloads, nested rows, and
# legacy aliases. Their parent screens exercise them. A new serializer that lands
# here fails the inventory example until it gets a spec or a deliberate entry.
WITHOUT_MODEL = %w[
  AddressSerializer
  Addresses::EditSerializer
  Addresses::FormDataSerializer
  Addresses::IndexSerializer
  Addresses::PersistedSerializer
  Addresses::ShowSerializer
  Attachments::FileSerializer
  Calendar::Events::ClientSerializer
  Calendar::Events::EmployeeSerializer
  Calendar::Events::HouseholdSerializer
  Caseloads::AssignmentSerializer
  Caseloads::ClientSerializer
  Caseloads::FacilitatorSerializer
  Clients::CoverageSerializer
  Clients::MemberSerializer
  Clients::ScheduleSerializer
  ClientsTrainings::ShowRowSerializer
  Dashboard::Stats::ActivityItemSerializer
  Dashboard::Stats::MyShiftSerializer
  Dashboard::Stats::OnCallSerializer
  Dashboard::Stats::OpenShiftSerializer
  Dashboard::Stats::PendingTerminationSerializer
  Dashboard::StatsSerializer
  EmailSerializer
  Emails::EditSerializer
  Emails::FormDataSerializer
  Emails::IndexSerializer
  Emails::PersistedSerializer
  Emails::ShowSerializer
  Employee::EmployeesTrainings::AssignmentSerializer
  Employees::ApplicantShowSerializer
  Employees::MemberSerializer
  Households::ScheduleSerializer
  IncidentReports::SirFormSerializer
  IncidentReports::SirForms::AgencyFieldSerializer
  IncidentReports::SirForms::AgencySerializer
  IncidentReports::SirForms::OptionListsSerializer
  IncidentReports::SirForms::OptionSerializer
  IncidentReports::SirForms::TypeGroupSerializer
  JobTitleSerializer
  JobTitles::EditSerializer
  JobTitles::FormDataSerializer
  JobTitles::IndexSerializer
  JobTitles::PersistedSerializer
  JobTitles::ShowSerializer
  Mar::Doses::BoardSerializer
  OnCall::EligibleEmployeeSerializer
  OnCall::LogEntryListSerializer
  OnCall::RequirementOptionSerializer
  Operations::Overview::IncidentsSerializer
  Operations::Overview::OnCallSerializer
  People::RosterSerializer
  PhoneSerializer
  Phones::EditSerializer
  Phones::FormDataSerializer
  Phones::IndexSerializer
  Phones::PersistedSerializer
  Phones::ShowSerializer
  Shifts::ClientSerializer
  Shifts::EmployeeSerializer
  Shifts::LastEditorSerializer
  Shifts::MissedVisitSerializer
  Shifts::ReviewSerializer
  SpotlightSerializer
].freeze

# ActiveRecord models with no factory. Their serializers render an unsaved record.
WITHOUT_FACTORY = %w[
  AuthenticationEvent
  Client::Appointment
  Client::Isp
  Client::IspObjective
  Client::IspReview
  Client::ServiceLog
  Client::SopGuide
  ClockEntry
  DocumentVersion
  IspTemplate
  IspTemplateObjective
  Mar::InventoryEntry
  NotificationRuleRecipient
  OnCall::LogEntry
  OnCall::Override
  OnCall::Period
  OnCall::RotationMember
  Role
  SensitiveAccessEvent
  UserSession
].freeze

# Records whose factory needs a parent or trait, or that come from a class method.
RECORD_BUILDERS = {
  "Calendar::EventException" => -> { create(:calendar_event_exception, :cancelled) },
  "Contact" => -> { create(:person).contact },
  "NotificationRule" => -> { NotificationRule.for(Notifications::Catalog.rule_keys.first) },
}.freeze

RSpec.describe "Serializers smoke" do # rubocop:disable RSpec/DescribeClass
  Rails.application.eager_load!

  # Other specs define throwaway serializers; keep the ones that live in the app.
  def self.serializer_classes
    (ApplicationSerializer.descendants + BaseSerializer.descendants).uniq.select { |klass|
      klass.name && Object.const_source_location(klass.name)&.first.to_s.include?("app/serializers")
    } - [ApplicationSerializer, BaseSerializer]
  end

  def self.model_class_for(serializer_class)
    parts = serializer_class.name.split("::")
    base_name = parts.last.delete_suffix("Serializer")
    model = if parts.size == 1
              base_name.constantize
            elsif VIEW_NAMES.include?(base_name)
              [*parts[0..-3], parts[-2].singularize].join("::").constantize
            else
              [*parts[0..-2], base_name].join("::").constantize
            end
    model if model.respond_to?(:limit)
  rescue NameError
    nil
  end

  def self.factory_for(model_class)
    FactoryBot.factories.to_a.find { |factory| factory.build_class == model_class }&.name
  end

  def record_for(model_class)
    builder = RECORD_BUILDERS[model_class.name]
    return instance_exec(&builder) if builder

    factory = self.class.factory_for(model_class)
    factory ? create(factory) : model_class.new
  end

  it "accounts for every serializer that has no model" do
    unresolved = self.class.serializer_classes.reject { |klass| self.class.model_class_for(klass) }

    expect(unresolved.map(&:name)).to match_array(WITHOUT_MODEL)
  end

  it "accounts for every serialized model that has no factory" do
    missing = self.class.serializer_classes.filter_map { |klass| self.class.model_class_for(klass) }.uniq.reject { |model|
      RECORD_BUILDERS.key?(model.name) || self.class.factory_for(model)
    }

    expect(missing.map(&:name)).to match_array(WITHOUT_FACTORY)
  end

  serializer_classes.select { |klass| model_class_for(klass) }.each do |serializer_class|
    it "#{serializer_class.name} renders a #{model_class_for(serializer_class).name}" do
      model_class = self.class.model_class_for(serializer_class)
      record = record_for(model_class)
      collection = serializer_class.name.end_with?("IndexSerializer") && record.persisted?

      rendered = serializer_class.render(collection ? model_class.where(id: record.id) : record)

      expect(rendered).to be_present
    end
  end
end
