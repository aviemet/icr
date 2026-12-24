# == Schema Information
#
# Table name: clients
#
#  id                        :uuid             not null, primary key
#  active_at                 :date
#  color                     :string
#  communication_notes       :text
#  ihss_authorized_hours     :decimal(8, 2)
#  ihss_notes                :text
#  ihss_share_of_cost        :decimal(10, 2)
#  inactive_at               :date
#  ipp_ends_on               :date
#  ipp_review_on             :date
#  ipp_starts_on             :date
#  medi_cal_number           :text
#  number                    :string
#  preferred_hospital        :string
#  preferred_language        :string
#  referred_by_other         :string
#  requires_24_hour_coverage :boolean          default(TRUE), not null
#  slug                      :string           not null
#  uci_number                :text
#  created_at                :datetime         not null
#  updated_at                :datetime         not null
#  person_id                 :uuid             not null
#  regional_center_id        :uuid
#
# Indexes
#
#  index_clients_on_person_id           (person_id)
#  index_clients_on_regional_center_id  (regional_center_id)
#  index_clients_on_slug                (slug) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (person_id => people.id)
#  fk_rails_...  (regional_center_id => regional_centers.id)
#
class Client < ApplicationRecord
  include Identificationable
  include Participantable
  include CalendarCustomizable
  include Personable
  include Attachment::HasImages
  include Attachment::HasDocuments

  encrypts :medi_cal_number
  encrypts :uci_number, deterministic: true
  encrypts :communication_notes
  encrypts :ihss_notes

  has_one_attached :portrait do |attachable|
    Attachment::Config.image_sizes.each do |name, dimensions|
      attachable.variant name, resize_to_fill: dimensions
    end
  end

  validates :portrait,
    content_type: { in: Attachment::Config.valid_image_types, spoofing_protection: true },
    size: { less_than: Attachment::Config.max_image_size },
    if: -> { portrait.attached? }

  include PgSearchable

  pg_search_config(
    against: [:active_at, :inactive_at, :number],
    associated_against: {
      person: [:first_name, :middle_name, :last_name]
    },
  )

  extend FriendlyId

  friendly_id :slug_candidates

  resourcify

  belongs_to :regional_center, optional: true

  validates :preferred_language, presence: true
  validate :referral_source_presence
  validate :referral_source_mutual_exclusion
  validate :person_dob_presence

  has_many :doctors_clients, dependent: :nullify
  has_many :doctors, through: :doctors_clients
  has_many :prescriptions, dependent: :destroy
  has_many :mar_doses, class_name: "Mar::Dose", dependent: nil
  has_many :mar_administrations, class_name: "Mar::Administration", dependent: :restrict_with_error
  has_many :mar_counts, class_name: "Mar::Count", dependent: :restrict_with_error

  has_many :households_clients, dependent: :destroy, inverse_of: :client
  has_one :current_households_client, -> {
    merge(HouseholdsClient.current)
  }, class_name: "HouseholdsClient", dependent: nil, inverse_of: :client
  has_one :household, through: :current_households_client

  has_many :clients_managers,
    class_name: "ClientsManager",
    dependent: :destroy,
    inverse_of: :client
  has_many :managers,
    class_name: "Employee",
    through: :clients_managers,
    source: :manager

  has_one :active_client_manager, -> {
    merge(ClientsManager.current)
  }, class_name: "ClientsManager", dependent: nil, inverse_of: :client
  has_one :current_manager, through: :active_client_manager, source: :manager

  has_many :clients_attendants,
    class_name: "ClientsAttendant",
    dependent: :destroy,
    inverse_of: :client
  has_many :attendants,
    class_name: "Employee",
    through: :clients_attendants,
    source: :attendant

  has_many :current_clients_attendants,
    -> { merge(ClientsAttendant.current.attendants) },
    class_name: "ClientsAttendant",
    dependent: nil,
    inverse_of: :client
  has_many :current_attendants,
    class_name: "Employee",
    through: :current_clients_attendants,
    source: :attendant

  has_many :support_contacts,
    class_name: "Client::SupportContact",
    dependent: :destroy,
    inverse_of: :client
  has_many :allergies,
    class_name: "Client::Allergy",
    dependent: :destroy,
    inverse_of: :client
  has_many :links,
    class_name: "Client::Link",
    dependent: :destroy,
    inverse_of: :client
  has_many :diagnoses,
    class_name: "Client::Diagnosis",
    dependent: :destroy,
    inverse_of: :client
  has_many :hospital_visits,
    class_name: "Client::HospitalVisit",
    dependent: :destroy,
    inverse_of: :client
  has_many :appointments,
    -> { order(appointment_at: :desc, created_at: :desc) },
    class_name: "Client::Appointment",
    dependent: :destroy,
    inverse_of: :client
  has_many :isps,
    -> { order(starts_on: :desc, created_at: :desc) },
    class_name: "Client::Isp",
    dependent: :destroy,
    inverse_of: :client
  has_many :service_logs,
    -> { order(occurred_on: :desc, created_at: :desc) },
    class_name: "Client::ServiceLog",
    dependent: :destroy,
    inverse_of: :client
  has_one :sop_guide,
    class_name: "Client::SopGuide",
    dependent: :destroy,
    inverse_of: :client
  has_one :health_passport,
    class_name: "Client::HealthPassport",
    dependent: :destroy,
    inverse_of: :client
  has_many :matching_taggings,
    class_name: "Client::MatchingTagging",
    dependent: :destroy,
    inverse_of: :client
  has_many :matching_tags,
    class_name: "MatchingTag",
    through: :matching_taggings
  has_one :emergency_plan,
    class_name: "Client::EmergencyPlan",
    dependent: :destroy,
    inverse_of: :client
  has_many :enrollments,
    class_name: "Client::Enrollment",
    dependent: :destroy,
    inverse_of: :client
  has_many :incident_reports, dependent: :nullify
  has_many :compliance_form_submissions,
    class_name: "Compliance::FormSubmission",
    dependent: :nullify,
    inverse_of: :client

  has_many :clients_trainings,
    class_name: "ClientsTraining",
    dependent: :destroy,
    inverse_of: :client
  has_many :trainings,
    class_name: "Employee::Training",
    through: :clients_trainings
  has_many :shift_templates, dependent: :destroy

  accepts_nested_attributes_for :support_contacts, allow_destroy: true
  accepts_nested_attributes_for :allergies, allow_destroy: true
  accepts_nested_attributes_for :diagnoses, allow_destroy: true

  scope :active, -> { where.not(active_at: nil).where(inactive_at: [nil, Date.tomorrow..]) }

  scope :includes_associated, -> {
    includes(
      :calendar_customization,
      :household,
      :matching_tags,
      { health_passport: :adl_entries },
      current_manager: :person,
      regional_center: { contact: :addresses },
      person: { contact: { addresses: :category, emails: :category, phones: :category } },
    )
  }

  scope :includes_index, -> {
    includes(
      :household,
      :regional_center,
      current_manager: :person,
      person: { contact: [:phones, :emails, :addresses] },
    )
  }

  scope :includes_schedule, -> {
    includes_associated.includes(
      clients_attendants: { attendant: :person },
      support_contacts: { person: { contact: [:phones, :emails, :addresses] } },
      shift_templates: { shift_template_entries: [:employee, :service_type, :clients] },
      household: {
        clients: [:person, :calendar_customization],
        shift_templates: { shift_template_entries: [:employee, :service_type, :clients] },
      },
    )
  }

  scope :includes_show, -> {
    with_attached_portrait.with_attached_images.includes_associated.includes(
      :current_attendants,
      doctors: :person,
      doctors_clients: { doctor: :person, client: :person },
      clients_managers: { manager: :person, client: :person },
      clients_attendants: { attendant: :person, client: :person },
      managers: :person,
      attendants: :person,
      support_contacts: { person: { contact: [:phones, :emails, :addresses] } },
      allergies: [],
      links: [],
      diagnoses: { doctor: :person },
      hospital_visits: [{ doctor: :person }, :incident_report],
      appointments: [{ doctor: :person }, :incident_report],
      isps: [:isp_template, :objectives, :reviews],
      service_logs: [],
      sop_guide: [],
      enrollments: :vendor,
      prescriptions: [:medication, :dosage, :pharmacy, :mar_schedules, { doctor: :person }],
      incident_reports: [:category, :reported_by, :reported_to, { doctor: :person, client: :person }],
      clients_trainings: :training,
      compliance_form_submissions: [:form_template, { conducted_by: :person }, :corrective_actions],
      documents: [:category, { document_versions: { file_attachment: :blob } }],
      shift_templates: { shift_template_entries: [{ employee: :person }, :service_type, { clients: :person }] },
      household: {
        clients: [:person, :calendar_customization],
        shift_templates: { shift_template_entries: [{ employee: :person }, :service_type, { clients: :person }] },
      },
      emergency_plan: [
        :responses,
        :physician,
        :agency_contact_employee,
        { emergency_contact_1: { person: { contact: [:phones, :addresses] } } },
        { emergency_contact_2: { person: { contact: [:phones, :addresses] } } },
        { evacuation_contact_1: { person: { contact: [:phones, :addresses] } } },
        { evacuation_contact_2: { person: { contact: [:phones, :addresses] } } },
      ],
    )
  }

  def visible_shift_templates
    household&.shift_templates || shift_templates
  end

  def schedule_events_between(start_time, end_time)
    ids = calendar_events.for_schedule_range(start_time, end_time).reselect("calendar_events.id")
    Calendar::Event.where(id: ids).with_schedule_association_preloads
  end

  after_create -> { self.update(active_at: Time.current) }

  def active?
    active_at.present? && (inactive_at.nil? || inactive_at > Time.zone.today)
  end

  def referral_label
    regional_center&.name.presence || referred_by_other.presence
  end

  def custom_attendant_colors?
    calendar_customization&.custom_attendant_colors == true
  end

  def update_custom_attendant_colors!(enabled)
    customization = calendar_customization || build_calendar_customization
    customization.update!(custom_attendant_colors: enabled)
  end

  private

  def referral_source_presence
    return if regional_center.present? || referred_by_other.present?

    errors.add(:base, "Referral source is required")
  end

  def referral_source_mutual_exclusion
    return if regional_center_id.blank? || referred_by_other.blank?

    errors.add(:base, "Choose a regional center or other referral, not both")
  end

  def person_dob_presence
    return if person.blank? || person.dob.present?

    person.errors.add(:dob, :blank)
    errors.add(:person, :invalid)
  end

  def slug_candidates
    [
      person&.name,
      [person&.name, :number]
    ]
  end
end
