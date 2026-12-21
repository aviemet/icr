class Clients::ShowSerializer < Clients::PersistedSerializer
  has_one :person, serializer: People::ShowSerializer
  has_one :household, serializer: Households::PersistedSerializer
  has_one :health_passport, serializer: Client::HealthPassports::PersistedSerializer, optional: true
  has_one :emergency_plan, serializer: Client::EmergencyPlans::PersistedSerializer, optional: true
  has_one :sop_guide, serializer: Client::SopGuides::PersistedSerializer, optional: true
  has_one :current_manager, serializer: Employees::PersistedSerializer

  has_many :current_attendants, serializer: Employees::PersistedSerializer
  has_many :doctors, serializer: Doctors::PersistedSerializer
  has_many :doctors_clients, serializer: DoctorsClients::PersistedSerializer
  has_many :support_contacts, serializer: Client::SupportContacts::PersistedSerializer
  has_many :allergies, serializer: Client::Allergies::PersistedSerializer
  has_many :links, serializer: Client::Links::PersistedSerializer
  has_many :diagnoses, serializer: Client::Diagnoses::PersistedSerializer
  has_many :hospital_visits, serializer: Client::HospitalVisits::PersistedSerializer
  has_many :appointments, serializer: Client::Appointments::PersistedSerializer
  has_many :isps, serializer: Client::Isps::PersistedSerializer
  has_many :service_logs, serializer: Client::ServiceLogs::PersistedSerializer
  has_many :enrollments, serializer: Client::Enrollments::PersistedSerializer
  has_many :prescriptions, serializer: Prescriptions::PersistedSerializer
  has_many :clients_managers, serializer: ClientsManagers::PersistedSerializer
  has_many :clients_attendants, serializer: ClientsAttendants::PersistedSerializer
  has_many :incident_reports, serializer: IncidentReports::PersistedSerializer
  has_many :clients_trainings, serializer: ClientsTrainings::ShowRowSerializer
  has_many :compliance_form_submissions, serializer: Compliance::FormSubmissions::PersistedSerializer
  has_many :documents, serializer: DocumentSerializer
  has_many :images, serializer: Attachments::FileSerializer
  has_many :visible_shift_templates, as: :shift_templates, serializer: ShiftTemplates::IndexSerializer
  has_many :matching_tags, serializer: MatchingTags::OptionsSerializer do
    @object.matching_tags.sort_by { |tag| [tag.position, tag.name] }
  end

  type :string, optional: true
  def portrait_url
    return unless @object.portrait.attached?

    Rails.application.routes.url_helpers.rails_blob_path(
      @object.portrait,
      only_path: true,
    )
  end

  type :string, optional: true
  def portrait_medium_url
    return unless @object.portrait.attached?

    Rails.application.routes.url_helpers.rails_blob_path(
      @object.portrait,
      only_path: true,
    )
  end

  type :number, optional: false
  def active_allergies_count
    @object.allergies.count(&:active?)
  end

  type :number, optional: false
  def active_prescriptions_count
    active_prescription_records.size
  end

  type :number, optional: false
  def incident_reports_count
    @object.incident_reports.size
  end

  type :number, optional: false
  def emergency_contacts_count
    @object.support_contacts.count(&:is_emergency)
  end

  private

  def active_prescription_records
    @object.prescriptions.select(&:active_on?)
  end
end
