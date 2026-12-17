# == Schema Information
#
# Table name: employees
#
#  id                            :uuid             not null, primary key
#  active_at                     :date
#  application_source            :string
#  color                         :string
#  communication_notes           :text
#  desired_compensation_cents    :integer
#  desired_compensation_currency :string           default("USD"), not null
#  desired_compensation_period   :integer
#  eligible_for_hire             :boolean          default(TRUE), not null
#  hiring_notes                  :text
#  inactive_at                   :datetime
#  ineligibility_reason          :text
#  number                        :string
#  overtime_policy               :string           default("standard"), not null
#  preferred_language            :string
#  slug                          :string           not null
#  status                        :integer
#  termination_reason            :text
#  created_at                    :datetime         not null
#  updated_at                    :datetime         not null
#  desired_job_title_id          :uuid
#  person_id                     :uuid             not null
#
# Indexes
#
#  index_employees_on_desired_job_title_id  (desired_job_title_id)
#  index_employees_on_person_id             (person_id)
#  index_employees_on_slug                  (slug) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (desired_job_title_id => job_titles.id)
#  fk_rails_...  (person_id => people.id)
#

class Employee < ApplicationRecord
  self.table_name = "employees"

  include Identificationable
  include Participantable
  include CalendarCustomizable
  include Personable
  has_one :user, through: :person
  include Attachment::HasImages
  include Attachment::HasDocuments
  include Employee::StateMachine
  include OnCall::AutoAddTrigger

  has_one_attached :resume
  has_one_attached :cover_letter

  monetize :desired_compensation_cents,
    allow_nil: true,
    numericality: { greater_than: 0, allow_nil: true }

  enum :desired_compensation_period, { hourly: 0, salary: 1 }, prefix: :desired

  extend FriendlyId

  friendly_id :slug_candidates, use: [:slugged, :history]

  include PgSearchable

  pg_search_config(
    against: [:active_at, :inactive_at, :number, :status, :communication_notes],
    associated_against: {
      person: [:first_name, :middle_name, :last_name, :nick_name],
      user: [:email],
    },
  )

  attribute :eligible_for_hire, :boolean, default: true

  enum :status, {
    applicant: 0,
    employed: 2,
    terminated: 4,
  }

  OVERTIME_POLICIES = {
    standard: "standard",
    personal_attendant: "personal_attendant",
  }.freeze

  enum :overtime_policy, OVERTIME_POLICIES, default: :standard, validate: true

  WORKFORCE_STATUSES = %w[employed terminated].freeze
  HIRING_STATES = %w[open offered declined withdrawn].freeze

  scope :workforce, -> { where(status: WORKFORCE_STATUSES) }
  scope :pipeline, -> { applicants }
  scope :open_hiring, -> {
    applicants.where.missing(:current_application_outcome)
  }
  scope :with_hiring_states, ->(states) {
    states = Array(states).map(&:to_s) & HIRING_STATES
    return pipeline.none if states.empty?
    return pipeline if states.sort == HIRING_STATES.sort

    open_offer_ids = Employee::Offer.open.select(:employee_id)
    relations = []
    if states.include?("open")
      relations << open_hiring.where.not(id: open_offer_ids)
    end
    if states.include?("offered")
      relations << open_hiring.where(id: open_offer_ids)
    end
    if states.include?("declined")
      relations << pipeline.joins(:current_application_outcome)
        .where(employee_application_outcomes: { kind: Employee::ApplicationOutcome.kinds[:declined] })
    end
    if states.include?("withdrawn")
      relations << pipeline.joins(:current_application_outcome)
        .where(employee_application_outcomes: { kind: Employee::ApplicationOutcome.kinds[:withdrawn] })
    end

    relations.reduce { |combined, relation| combined.or(relation) }
  }

  def pipeline?
    applicant?
  end

  def workforce?
    WORKFORCE_STATUSES.include?(status)
  end

  def open_offer?
    offers.any?(&:open?)
  end

  def in_open_hiring?
    applicant? && current_outcome_record.blank?
  end

  def application_declined?
    current_outcome_record&.declined?
  end

  def application_withdrawn?
    current_outcome_record&.withdrawn?
  end

  def hiring_state
    return "withdrawn" if application_withdrawn?
    return "declined" if application_declined?
    return "offered" if open_offer?

    "open"
  end

  def current_outcome_record
    if association(:current_application_outcome).loaded?
      current_application_outcome
    else
      application_outcomes.current.first
    end
  end

  resourcify

  ##############
  # Job Titles #
  ##############
  has_many :employees_job_titles, class_name: "Employee::EmployeesJobTitle", dependent: :destroy
  has_many :job_titles, through: :employees_job_titles, class_name: "Employee::JobTitle"
  has_one :active_employees_job_title, -> {
    where(
      "employees_job_titles.starts_at <= ? AND (employees_job_titles.ends_at IS NULL OR employees_job_titles.ends_at >= ?)",
      1.second.from_now,
      1.second.from_now,
    )
  }, class_name: "Employee::EmployeesJobTitle", dependent: :destroy, inverse_of: :employee
  has_one :job_title, through: :active_employees_job_title, source: :job_title, class_name: "Employee::JobTitle"

  def job_title=(new_job_title)
    assign_job_title(new_job_title)
  end

  def assign_job_title(new_job_title, starts_at: Time.current, application_type: :new_hire)
    if new_job_title.is_a?(String) || new_job_title.is_a?(Symbol)
      search_term = new_job_title.to_s
      new_job_title = Employee::JobTitle.find_by(name: search_term.titleize) ||
        Employee::JobTitle.find_by(slug: search_term.parameterize)
    end

    return if job_title == new_job_title

    transaction do
      active_employees_job_title&.update(ends_at: starts_at, application_type: :position_change, offer_status: :accepted)

      employees_job_titles.create!(
        job_title: new_job_title,
        starts_at: starts_at,
        application_type: application_type,
        offer_status: :accepted,
      )
    end

    reload
    Rails.cache.delete("user_permissions/#{user.id}") if user.present?
  end

  ##########
  # Shifts #
  ##########
  has_many :shifts, dependent: :destroy
  has_many :shift_events, through: :shifts, class_name: "Calendar::Event", source: :calendar_event, dependent: :destroy

  def schedule_events_between(start_time, end_time)
    ids = all_events.distinct.for_schedule_range(start_time, end_time).reselect("calendar_events.id")
    Calendar::Event.where(id: ids).with_schedule_association_preloads
  end

  #############
  # Pay Rates #
  #############
  has_many :pay_rates, class_name: "Employee::PayRate", dependent: :destroy, inverse_of: :employee
  has_one :current_pay_rate, -> {
    where("pay_rates.starts_at IS NULL OR pay_rates.starts_at <= ?", Time.current)
      .where("pay_rates.ends_at IS NULL OR pay_rates.ends_at >= ?", Time.current)
      .order(starts_at: :desc)
  }, class_name: "Employee::PayRate", inverse_of: :employee, dependent: nil

  ############
  # Managers #
  ############
  has_many :managed_employees_managers,
    class_name: "Employee::EmployeesManager",
    foreign_key: :manager_id,
    dependent: :destroy,
    inverse_of: :manager
  has_many :managed_employees, through: :managed_employees_managers, source: :employee

  has_many :managers_employees_managers,
    class_name: "Employee::EmployeesManager",
    dependent: nil,
    inverse_of: :employee
  has_many :managers, through: :managers_employees_managers, source: :manager

  has_one :primary_manager_assignment, -> {
    where(primary: true)
      .where(
        "employees_managers.starts_at <= ? AND (employees_managers.ends_at IS NULL OR employees_managers.ends_at >= ?)",
        Time.current,
        Time.current,
      )
  }, class_name: "Employee::EmployeesManager", dependent: nil, inverse_of: :employee
  has_one :primary_manager, through: :primary_manager_assignment, source: :manager

  ###################
  # Managed Clients #
  ###################
  has_many :clients_managers,
    class_name: "ClientsManager",
    foreign_key: :manager_id,
    dependent: :destroy,
    inverse_of: :manager

  has_many :all_managed_clients,
    through: :clients_managers,
    source: :client

  has_many :active_clients_managers, -> {
    where("starts_at <= ? AND (ends_at IS NULL OR ends_at >= ?)", Time.current, Time.current)
  },
    class_name: "ClientsManager",
    foreign_key: :manager_id,
    dependent: :destroy,
    inverse_of: :manager

  has_many :managed_clients,
    through: :active_clients_managers,
    source: :client

  ####################
  # Attended Clients #
  ####################
  has_many :clients_attendants,
    class_name: "ClientsAttendant",
    foreign_key: :attendant_id,
    dependent: :destroy,
    inverse_of: :attendant

  has_many :all_attended_clients,
    through: :clients_attendants,
    source: :client

  has_many :active_clients_attendants, -> {
    where(starts_at: ..Time.current)
  },
    class_name: "ClientsAttendant",
    foreign_key: :attendant_id,
    dependent: :destroy,
    inverse_of: :attendant

  has_many :attended_clients,
    through: :active_clients_attendants,
    source: :client

  ##############
  # Trainings  #
  ##############

  has_many :employees_trainings, class_name: "Employee::EmployeesTraining", dependent: :destroy, inverse_of: :employee
  has_many :trainings, through: :employees_trainings

  #################
  # HR records    #
  #################
  has_many :emergency_contacts, class_name: "Employee::EmergencyContact", dependent: :destroy, inverse_of: :employee
  has_many :references, class_name: "Employee::Reference", dependent: :destroy, inverse_of: :employee
  has_many :credentials, class_name: "Employee::Credential", dependent: :destroy, inverse_of: :employee
  has_many :clearances, class_name: "Employee::Clearance", dependent: :destroy, inverse_of: :employee
  has_many :interviews, class_name: "Employee::Interview", dependent: :destroy, inverse_of: :employee
  has_many :offers, class_name: "Employee::Offer", dependent: :destroy, inverse_of: :employee
  has_many :application_outcomes, class_name: "Employee::ApplicationOutcome", dependent: :destroy, inverse_of: :employee
  has_one :current_application_outcome,
    -> { where(superseded_at: nil) },
    class_name: "Employee::ApplicationOutcome",
    dependent: nil,
    inverse_of: :employee
  belongs_to :desired_job_title, class_name: "Employee::JobTitle", optional: true

  ####################
  # Interview Notes  #
  ####################

  has_many :interview_notes, class_name: "Employee::InterviewNote", dependent: :destroy, inverse_of: :employee

  has_many :reported_incident_reports, class_name: "IncidentReport", foreign_key: :reported_by_id, dependent: :destroy, inverse_of: :reported_by
  has_many :received_incident_reports, class_name: "IncidentReport", foreign_key: :reported_to_id, dependent: :destroy, inverse_of: :reported_to

  accepts_nested_attributes_for :emergency_contacts, allow_destroy: true
  accepts_nested_attributes_for :references, allow_destroy: true

  scope :applicants, -> { where(status: :applicant) }
  scope :actively_employed, -> { where(status: :employed) }
  scope :terminated, -> { where(status: :terminated) }
  scope :pending_termination, -> { actively_employed.where("inactive_at > ?", Time.current) }
  scope :eligible_for_hire, -> { where(eligible_for_hire: true) }
  scope :not_eligible_for_hire, -> { where(eligible_for_hire: false) }

  scope :includes_associated, -> { includes([:person, :job_title, :calendar_customization]) }

  scope :includes_roster, -> {
    includes(
      :current_pay_rate,
      :desired_job_title,
      :current_application_outcome,
      :offers,
      job_title: :department,
      primary_manager: :person,
      person: [
        { user: :pending_invitations },
        { contact: [:phones, :emails, :addresses] },
      ],
    )
  }

  scope :includes_show, -> {
    with_attached_resume.with_attached_cover_letter.with_attached_images.includes_associated.includes(
      :pay_rates,
      :credentials,
      :clearances,
      :current_application_outcome,
      attended_clients: :person,
      managed_clients: :person,
      clients_managers: { client: { person: :contact } },
      clients_attendants: { client: { person: :contact } },
      managers_employees_managers: { manager: { person: :contact } },
      primary_manager: { person: :contact },
      employees_trainings: :training,
      emergency_contacts: { person: { contact: [:phones, :emails, :addresses] } },
      interviews: [:interview_notes, :interviewers],
      offers: :job_title,
      desired_job_title: [],
      person: { contact: { addresses: :category, emails: :category, phones: :category } },
      identifications: { documents: [:category, { document_versions: { file_attachment: :blob } }] },
      documents: [:category, { document_versions: { file_attachment: :blob } }],
    )
  }

  scope :includes_applicant_show, -> {
    with_attached_resume.with_attached_cover_letter.with_attached_images.includes_associated.includes(
      :credentials,
      :clearances,
      :current_application_outcome,
      references: { person: { contact: [:phones, :emails, :addresses] } },
      interviews: [:interview_notes, :interviewers],
      offers: :job_title,
      desired_job_title: [],
      person: { contact: { addresses: :category, emails: :category, phones: :category } },
      identifications: { documents: [:category, { document_versions: { file_attachment: :blob } }] },
      documents: [:category, { document_versions: { file_attachment: :blob } }],
    )
  }

  def all_events
    shift_sql = shift_events.select(:id).to_sql
    participant_sql = calendar_events.select(:id).to_sql

    Calendar::Event.where("calendar_events.id IN (#{shift_sql} UNION #{participant_sql})")
  end

  def active?
    employed? && active_at.present? && (inactive_at.nil? || inactive_at > Time.current)
  end

  def eligible_for_hire?
    eligible_for_hire
  end

  def pending_termination?
    employed? && inactive_at.present? && inactive_at > Time.current
  end

  def pending_termination_at
    pending_termination? ? inactive_at : nil
  end

  validates :active_at, presence: true, if: -> { employed? }
  validates :inactive_at, presence: true, if: -> { terminated? }
  validates :termination_reason, presence: true, if: -> { terminated? }
  validates :ineligibility_reason, presence: true, if: -> { current_outcome_record.present? }

  private

  def slug_candidates
    if person&.name
      [
        person.name,
        [person.name, :number]
      ]
    else
      [number]
    end
  end

  def on_call_auto_add_relevant?
    saved_change_to_status?
  end
end
