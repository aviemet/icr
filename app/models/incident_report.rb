# == Schema Information
#
# Table name: incident_reports
#
#  id                              :uuid             not null, primary key
#  agency_notified_at              :datetime
#  aps_contact_name                :text
#  aps_contacted                   :boolean          default(FALSE), not null
#  aps_contacted_on                :date
#  case_manager_name               :text
#  ccl_contact_name                :text
#  ccl_contacted                   :boolean          default(FALSE), not null
#  ccl_contacted_on                :date
#  client_address                  :text
#  client_dob                      :text
#  client_name                     :text
#  client_sex                      :string
#  client_uci                      :text
#  cps_contact_name                :text
#  cps_contacted                   :boolean          default(FALSE), not null
#  cps_contacted_on                :date
#  crime_type_other                :text
#  description                     :text
#  dhs_contact_name                :text
#  dhs_contacted                   :boolean          default(FALSE), not null
#  dhs_contacted_on                :date
#  hospital_name                   :text
#  hospital_type_other             :text
#  immediate_action                :text
#  incident_date_certainty         :string
#  incident_time_certainty         :string
#  incident_type_other             :text
#  incident_types                  :string           default([]), not null, is an Array
#  individual_priority             :text
#  last_fall_on                    :date
#  location                        :text
#  location_kind                   :string
#  ltco_contact_name               :text
#  ltco_contacted                  :boolean          default(FALSE), not null
#  ltco_contacted_on               :date
#  medical_treatment               :text
#  occurred_at                     :datetime
#  optional_comments               :text
#  other_agency_contact_name       :text
#  other_agency_contacted          :boolean          default(FALSE), not null
#  other_agency_contacted_on       :date
#  other_agency_label              :text
#  other_custodian_address         :text
#  other_custodian_city_zip        :text
#  other_custodian_name            :text
#  other_custodian_phone           :text
#  other_type_specify              :text
#  parent_guardian_contact_name    :text
#  parent_guardian_contacted       :boolean          default(FALSE), not null
#  parent_guardian_contacted_on    :date
#  perpetrator_relationship        :string
#  police_badge                    :text
#  police_contact_name             :text
#  police_contacted                :boolean          default(FALSE), not null
#  police_contacted_on             :date
#  prevention_plan                 :text
#  regional_center_notified_person :text
#  report_date                     :date
#  reported_at                     :datetime
#  reporting_person_name           :text
#  reporting_person_phone          :text
#  signature_text                  :text
#  signed_on                       :date
#  treating_physician              :text
#  witnesses                       :text
#  created_at                      :datetime         not null
#  updated_at                      :datetime         not null
#  category_id                     :uuid             not null
#  client_id                       :uuid             not null
#  doctor_id                       :uuid
#  regional_center_id              :uuid
#  reported_by_id                  :uuid             not null
#  reported_to_id                  :uuid             not null
#
# Indexes
#
#  index_incident_reports_on_category_id         (category_id)
#  index_incident_reports_on_client_id           (client_id)
#  index_incident_reports_on_doctor_id           (doctor_id)
#  index_incident_reports_on_regional_center_id  (regional_center_id)
#  index_incident_reports_on_reported_by_id      (reported_by_id)
#  index_incident_reports_on_reported_to_id      (reported_to_id)
#
# Foreign Keys
#
#  fk_rails_...  (category_id => categories.id)
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (doctor_id => doctors.id)
#  fk_rails_...  (regional_center_id => regional_centers.id)
#  fk_rails_...  (reported_by_id => people.id)
#  fk_rails_...  (reported_to_id => people.id)
#
class IncidentReport < ApplicationRecord
  include Categorizable

  SEX_VALUES = %w[male female other].freeze
  CERTAINTY_VALUES = %w[definitive approximate].freeze
  PERPETRATOR_RELATIONSHIPS = %w[
    unknown
    self
    vendor_employee
    non_vendor
    another_consumer
    relative
    known_individual
    not_applicable
  ].freeze
  LOCATION_KINDS = %w[
    psychiatric_treatment_center
    snf_hospital
    consumer_residence
    other
    job_site
    community_setting
    day_program
    in_transit
  ].freeze

  encrypts :description
  encrypts :location
  encrypts :client_name
  encrypts :client_dob
  encrypts :client_uci
  encrypts :client_address
  encrypts :case_manager_name
  encrypts :regional_center_notified_person
  encrypts :incident_type_other
  encrypts :crime_type_other
  encrypts :hospital_type_other
  encrypts :other_type_specify
  encrypts :medical_treatment
  encrypts :treating_physician
  encrypts :hospital_name
  encrypts :other_custodian_name
  encrypts :other_custodian_address
  encrypts :other_custodian_city_zip
  encrypts :other_custodian_phone
  encrypts :ccl_contact_name
  encrypts :cps_contact_name
  encrypts :parent_guardian_contact_name
  encrypts :police_contact_name
  encrypts :police_badge
  encrypts :dhs_contact_name
  encrypts :aps_contact_name
  encrypts :ltco_contact_name
  encrypts :other_agency_label
  encrypts :other_agency_contact_name
  encrypts :individual_priority
  encrypts :immediate_action
  encrypts :prevention_plan
  encrypts :witnesses
  encrypts :optional_comments
  encrypts :reporting_person_name
  encrypts :reporting_person_phone
  encrypts :signature_text

  include PgSearchable
  pg_search_config(against: [:occurred_at, :reported_at, :agency_notified_at])

  resourcify

  belongs_to :client
  belongs_to :doctor, optional: true
  belongs_to :regional_center, optional: true
  belongs_to :reported_by, class_name: "Employee", primary_key: :person_id
  belongs_to :reported_to, class_name: "Employee", primary_key: :person_id

  has_many :hospital_visits, class_name: "Client::HospitalVisit", dependent: :nullify, inverse_of: :incident_report

  validates :client_sex, inclusion: { in: SEX_VALUES }, allow_blank: true
  validates :incident_date_certainty, inclusion: { in: CERTAINTY_VALUES }, allow_blank: true
  validates :incident_time_certainty, inclusion: { in: CERTAINTY_VALUES }, allow_blank: true
  validates :perpetrator_relationship, inclusion: { in: PERPETRATOR_RELATIONSHIPS }, allow_blank: true
  validates :location_kind, inclusion: { in: LOCATION_KINDS }, allow_blank: true
  validate :incident_types_are_known

  before_validation :normalize_incident_types
  before_validation :assign_sir_defaults
  before_validation :assign_category_from_incident_types

  scope :includes_associated, -> { includes([:reported_by, :client, :reported_to, :doctor, :hospital_visits, :regional_center]) }

  private

  def normalize_incident_types
    self.incident_types = Array(incident_types).map(&:to_s).map(&:strip).compact_blank.uniq
  end

  def incident_types_are_known
    unknown = incident_types - SirTypes::KEYS
    return if unknown.empty?

    errors.add(:incident_types, :invalid)
  end

  def assign_sir_defaults
    return if client.blank?

    person = client.person
    self.client_name = person&.name if client_name.blank?
    self.client_dob = person&.dob&.iso8601 if client_dob.blank? && person&.dob.present?
    self.client_uci = client.uci_number if client_uci.blank?
    self.client_address = formatted_client_address if client_address.blank?
    self.regional_center_id ||= client.regional_center_id || Company.instance.regional_center_id
    self.report_date ||= reported_at&.to_date || Date.current
    self.regional_center_notified_person = reported_to&.name if regional_center_notified_person.blank?
    self.treating_physician = doctor&.name if treating_physician.blank?
    self.hospital_name = hospital_visits.first&.hospital_name if hospital_name.blank?
    self.reporting_person_name = reported_by&.name if reporting_person_name.blank?
    reporting_contact = reported_by&.person&.contact
    self.reporting_person_phone = reporting_contact&.resolved_primary_phone&.number if reporting_person_phone.blank?
    self.signed_on ||= reported_at&.to_date
    self.case_manager_name = client.current_manager&.name if case_manager_name.blank?
  end

  def assign_category_from_incident_types
    category_name = SirTypes.category_name_for(incident_types)
    return if category_name.blank?

    matched = Category.type("IncidentReport").find_by(name: category_name, parent_id: nil)
    self.category = matched if matched
  end

  def formatted_client_address
    address = client.person&.contact&.resolved_primary_address
    return if address.blank?

    [
      address.address,
      address.address_2.presence,
      [address.city, address.region, address.postal].compact_blank.join(", "),
    ].compact_blank.join(", ")
  end
end
