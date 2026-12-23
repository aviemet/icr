# == Schema Information
#
# Table name: incident_reports
#
#  id                 :uuid             not null, primary key
#  agency_notified_at :datetime
#  description        :text
#  finalized_at       :datetime
#  fir_details        :text
#  incident_types     :string           default([]), not null, is an Array
#  location           :text
#  occurred_at        :datetime
#  report_type        :string           default("sir"), not null
#  reported_at        :datetime
#  sir_answers        :text
#  sir_form_code      :string
#  sir_form_revision  :string
#  sir_form_snapshot  :text
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  category_id        :uuid             not null
#  client_id          :uuid             not null
#  doctor_id          :uuid
#  regional_center_id :uuid
#  reported_by_id     :uuid             not null
#  reported_to_id     :uuid             not null
#
# Indexes
#
#  index_incident_reports_on_category_id         (category_id)
#  index_incident_reports_on_client_id           (client_id)
#  index_incident_reports_on_doctor_id           (doctor_id)
#  index_incident_reports_on_regional_center_id  (regional_center_id)
#  index_incident_reports_on_report_type         (report_type)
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

  REPORT_TYPES = %w[sir fir].freeze
  FIR_CATEGORIES = %w[
    medication_error
    behavioral
    fall_no_injury
    property_damage
    staff_concern
    other
  ].freeze
  MED_ERROR_TYPES = %w[
    missed_dose
    wrong_dose
    wrong_time
    wrong_medication
    count_discrepancy
    refused
    other
  ].freeze
  FIR_FIELDS = {
    "fir_category" => "select",
    "immediate_action_taken" => "text",
    "follow_up_required" => "boolean",
    "follow_up_notes" => "text",
    "medication_name" => "string",
    "med_error_type" => "select",
    "prescriber_notified" => "boolean",
    "pharmacy_notified" => "boolean",
    "family_notified" => "boolean",
  }.freeze

  attribute :sir_answers, :json, default: -> { {} }
  attribute :sir_form_snapshot, :json, default: -> { {} }
  attribute :fir_details, :json, default: -> { {} }

  encrypts :description
  encrypts :location
  encrypts :sir_answers
  encrypts :sir_form_snapshot
  encrypts :fir_details

  include PgSearchable
  pg_search_config(against: [:occurred_at, :reported_at, :agency_notified_at])

  resourcify

  belongs_to :client
  belongs_to :doctor, optional: true
  belongs_to :regional_center, optional: true
  belongs_to :reported_by, class_name: "Employee", primary_key: :person_id
  belongs_to :reported_to, class_name: "Employee", primary_key: :person_id

  has_many :hospital_visits, class_name: "Client::HospitalVisit", dependent: :nullify, inverse_of: :incident_report

  validates :report_type, inclusion: { in: REPORT_TYPES }
  validate :incident_types_are_known
  validate :sir_answers_are_known, if: :sir?
  validate :sir_selects_are_known, if: :sir?
  validate :fir_details_are_known
  validate :fir_selects_are_known

  before_validation :normalize_incident_types
  before_validation :normalize_fir_details
  before_validation :assign_sir_form_identity, if: :sir?
  before_validation :normalize_sir_answers, if: :sir?
  before_validation :assign_sir_defaults, if: :sir?
  before_validation :assign_category_from_incident_types
  before_update :prevent_changes_when_finalized
  before_destroy :prevent_destroy_when_finalized

  scope :includes_associated, -> {
    includes([
      :reported_by,
      :reported_to,
      :hospital_visits,
      :regional_center,
      { client: :person },
      { doctor: :person },
    ])
  }

  scope :includes_index, -> { all }
  scope :unfinalized, -> { where(finalized_at: nil) }

  IncidentReports::SirForm.current.answer_fields.each do |field|
    key = field.fetch("key")
    kind = field.fetch("kind")

    define_method(key) { read_sir_answer(key, kind) }
    define_method("#{key}=") { |value| write_sir_answer(key, value, kind) }
  end

  FIR_FIELDS.each do |key, kind|
    define_method(key) { read_fir_detail(key, kind) }
    define_method("#{key}=") { |value| write_fir_detail(key, value, kind) }
  end

  def sir?
    report_type == "sir"
  end

  def fir?
    report_type == "fir"
  end

  def sir_form
    IncidentReports::SirForm.for_report(self)
  end

  def sir_answers_hash
    (sir_answers.presence || {}).deep_stringify_keys
  end

  def fir_details_hash
    (fir_details.presence || {}).deep_stringify_keys
  end

  def finalized?
    finalized_at.present?
  end

  def finalize!(user)
    if finalized?
      errors.add(:base, I18n.t("incident_reports.already_finalized"))
      raise ActiveRecord::RecordInvalid, self
    end

    PaperTrail.request(whodunnit: user.id) do
      update!(finalized_at: Time.current)
    end
  end

  def escalate_to_sir!(user)
    if finalized?
      errors.add(:base, I18n.t("incident_reports.finalized_locked"))
      raise ActiveRecord::RecordInvalid, self
    end

    if sir?
      errors.add(:base, I18n.t("incident_reports.already_sir"))
      raise ActiveRecord::RecordInvalid, self
    end

    PaperTrail.request(whodunnit: user.id) do
      self.paper_trail_event = "escalate_to_sir"
      self.report_type = "sir"
      assign_sir_form_identity
      assign_sir_defaults
      save!
    ensure
      self.paper_trail_event = nil
    end
  end

  private

  def prevent_changes_when_finalized
    return if finalized_at_in_database.blank?

    errors.add(:base, I18n.t("incident_reports.finalized_locked"))
    throw(:abort)
  end

  def prevent_destroy_when_finalized
    return unless finalized?

    errors.add(:base, I18n.t("incident_reports.finalized_locked"))
    throw(:abort)
  end

  def read_sir_answer(key, kind)
    value = sir_answers_hash[key]
    case kind
    when "boolean"
      value == true
    when "date"
      parse_sir_date(value)
    else
      value
    end
  end

  def write_sir_answer(key, value, kind)
    answers = sir_answers_hash
    answers[key] = case kind
                   when "boolean"
                     ActiveModel::Type::Boolean.new.cast(value) == true
                   when "date"
                     stored_sir_date(value)
                   else
                     value.presence
                   end
    self.sir_answers = answers
  end

  def parse_sir_date(value)
    return if value.blank?
    return value if value.is_a?(Date)

    Date.parse(value.to_s)
  rescue Date::Error
    nil
  end

  def stored_sir_date(value)
    return if value.blank?
    return value.iso8601 if value.respond_to?(:iso8601) && !value.is_a?(String)

    Date.parse(value.to_s).iso8601
  rescue Date::Error
    value.to_s
  end

  def normalize_incident_types
    self.incident_types = Array(incident_types).map(&:to_s).map(&:strip).compact_blank.uniq
  end

  def assign_sir_form_identity
    return if persisted? && sir_form_snapshot.present?

    form = IncidentReports::SirForm.current
    self.sir_form_code = form.code if sir_form_code.blank?
    self.sir_form_revision = form.revision if sir_form_revision.blank?
    self.sir_form_snapshot = form.snapshot if sir_form_snapshot.blank?
  end

  def normalize_sir_answers
    answers = IncidentReports::SirAnswers.normalize(sir_answers_hash, form: sir_form)
    sir_form.answer_fields.each do |field|
      next unless field.fetch("kind") == "boolean"
      next if answers.key?(field.fetch("key"))

      answers[field.fetch("key")] = false
    end
    self.sir_answers = answers
  end

  def incident_types_are_known
    unknown = incident_types - sir_form.type_keys
    return if unknown.empty?

    errors.add(:incident_types, :invalid)
  end

  def sir_answers_are_known
    unknown = sir_answers_hash.keys - sir_form.answer_keys
    return if unknown.empty?

    errors.add(:sir_answers, :invalid)
  end

  def sir_selects_are_known
    sir_form.answer_fields.each do |field|
      next unless field.fetch("kind") == "select"

      value = read_sir_answer(field.fetch("key"), "select")
      next if value.blank?
      next if sir_form.option_values(field.fetch("options")).include?(value)

      errors.add(field.fetch("key"), :inclusion)
    end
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
    category_name = sir_form.category_name_for(incident_types)
    return if category_name.blank?

    matched = Category.type("IncidentReport").find_by(name: category_name, parent_id: nil)
    self.category = matched if matched
  end

  def formatted_client_address
    address = client.person&.contact&.resolved_primary_address
    return if address.blank?

    Formatters.address_one_line(address)
  end

  def read_fir_detail(key, kind)
    value = fir_details_hash[key]
    kind == "boolean" ? value == true : value
  end

  def write_fir_detail(key, value, kind)
    details = fir_details_hash
    details[key] = kind == "boolean" ? ActiveModel::Type::Boolean.new.cast(value) == true : value.presence
    self.fir_details = details
  end

  def normalize_fir_details
    details = fir_details_hash
    FIR_FIELDS.each do |key, kind|
      if kind == "boolean"
        details[key] = ActiveModel::Type::Boolean.new.cast(details[key]) == true
      elsif details.key?(key)
        details[key] = details[key].presence
      end
    end
    self.fir_details = details
  end

  def fir_details_are_known
    unknown = fir_details_hash.keys - FIR_FIELDS.keys
    return if unknown.empty?

    errors.add(:fir_details, :invalid)
  end

  def fir_selects_are_known
    if fir_category.present? && FIR_CATEGORIES.exclude?(fir_category)
      errors.add(:fir_category, :inclusion)
    end

    if med_error_type.present? && MED_ERROR_TYPES.exclude?(med_error_type)
      errors.add(:med_error_type, :inclusion)
    end
  end
end
