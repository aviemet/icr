class Employees::ApplicantShowSerializer < Employees::PersistedSerializer
  has_one :person, serializer: People::ShowSerializer
  has_one :current_application_outcome, serializer: Employee::ApplicationOutcomes::PersistedSerializer, optional: true

  has_many :references, serializer: Employee::References::PersistedSerializer
  has_many :credentials, serializer: Employee::Credentials::PersistedSerializer
  has_many :clearances, serializer: Employee::Clearances::PersistedSerializer
  has_many :identifications, serializer: Identifications::ShowSerializer
  has_many :interviews, serializer: Employee::Interviews::PersistedSerializer
  has_many :offers, serializer: Employee::Offers::PersistedSerializer
  has_many :documents, serializer: DocumentSerializer
  has_many :images, serializer: Attachments::FileSerializer

  type :string, optional: false
  delegate :hiring_state, to: :@object

  type :number, optional: false
  def expiring_credentials_count
    @object.credentials.count(&:expiring_soon?)
  end

  type :number, optional: false
  def expiring_clearances_count
    @object.clearances.count(&:expiring_soon?)
  end
end
