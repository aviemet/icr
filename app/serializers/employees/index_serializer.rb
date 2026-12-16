class Employees::IndexSerializer < ApplicationSerializer
  object_as :employee, model: "Employee"

  include Persisted
  include PersonFields

  attributes(
    :slug,
    :number,
    :active_at,
    :inactive_at,
    :color,
    :status,
    :preferred_language,
    :communication_notes,
    :eligible_for_hire,
    :termination_reason,
    :overtime_policy,
  )

  belongs_to :person, serializer: People::RosterSerializer
  has_one :job_title, serializer: Employee::JobTitleSerializer
  belongs_to :desired_job_title, serializer: Employee::JobTitleSerializer, optional: true
  has_one :current_pay_rate, serializer: Employee::PayRates::PersistedSerializer, optional: true
  belongs_to :pipeline_stage, serializer: Employee::PipelineStages::PersistedSerializer, optional: true
  belongs_to :pipeline_owner, serializer: Employees::PersistedSerializer, optional: true

  type :string, optional: true
  def pipeline_owner_name
    @object.pipeline_owner&.person&.name
  end

  type :DateTime, optional: true
  def next_interview_at
    @object.interviews
      .select { |interview| interview.scheduled_at.present? && interview.scheduled_at >= Time.current }
      .min_by(&:scheduled_at)
      &.scheduled_at
  end

  type :string, optional: true
  def phone_number
    @object.person&.contact&.resolved_primary_phone&.number
  end

  type :string, optional: true
  def email_address
    @object.person&.contact&.resolved_primary_email&.email
  end

  type :string, optional: true
  def city
    address = @object.person&.contact&.resolved_primary_address
    return if address.nil?

    [address.city, address.region].compact_blank.join(", ").presence
  end

  type :string, optional: true
  def manager_name
    @object.primary_manager&.person&.name
  end

  type :string, optional: true
  def login_email
    @object.person&.user&.email
  end
end
