# == Schema Information
#
# Table name: prescriptions
#
#  id                       :uuid             not null, primary key
#  administration_mode      :integer          default("assisted_self"), not null
#  controlled_schedule      :integer
#  discontinued_at          :datetime
#  discontinued_reason      :text
#  ends_at                  :date
#  instructions             :text
#  prn_follow_up_minutes    :integer
#  prn_indication           :text
#  prn_max_doses_per_day    :integer
#  prn_min_interval_minutes :integer
#  rx_number                :text
#  starts_at                :date
#  track_inventory          :boolean          default(FALSE), not null
#  units_per_dose           :decimal(, )      default(1.0), not null
#  created_at               :datetime         not null
#  updated_at               :datetime         not null
#  client_id                :uuid             not null
#  doctor_id                :uuid             not null
#  dosage_id                :uuid             not null
#  medication_id            :uuid             not null
#  pharmacy_id              :uuid
#  replaces_id              :uuid
#
# Indexes
#
#  index_prescriptions_on_client_id      (client_id)
#  index_prescriptions_on_doctor_id      (doctor_id)
#  index_prescriptions_on_dosage_id      (dosage_id)
#  index_prescriptions_on_medication_id  (medication_id)
#  index_prescriptions_on_pharmacy_id    (pharmacy_id)
#  index_prescriptions_on_replaces_id    (replaces_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (doctor_id => doctors.id)
#  fk_rails_...  (dosage_id => dosages.id)
#  fk_rails_...  (medication_id => medications.id)
#  fk_rails_...  (pharmacy_id => pharmacies.id)
#  fk_rails_...  (replaces_id => prescriptions.id)
#
class Prescription < ApplicationRecord
  resourcify

  encrypts :prn_indication
  encrypts :instructions
  encrypts :rx_number
  encrypts :discontinued_reason

  LOCKED_ATTRIBUTES = %w[medication_id dosage_id administration_mode controlled_schedule client_id].freeze

  enum :administration_mode, { assisted_self: 0, staff_administered: 1 }, prefix: :mode
  enum :controlled_schedule, { ii: 2, iii: 3, iv: 4, v: 5 }, prefix: :schedule

  belongs_to :medication
  belongs_to :client
  belongs_to :doctor
  belongs_to :dosage
  belongs_to :pharmacy, optional: true
  belongs_to :replaces, class_name: "Prescription", optional: true

  has_one :replaced_by, class_name: "Prescription", foreign_key: :replaces_id, inverse_of: :replaces,
    dependent: :nullify
  has_many :mar_doses, class_name: "Mar::Dose", dependent: :destroy
  has_many :mar_schedules, -> { order(:starts_on) }, class_name: "Mar::Schedule", inverse_of: :prescription,
    dependent: :destroy
  has_many :mar_administrations, class_name: "Mar::Administration", dependent: :restrict_with_error
  has_many :mar_inventory_entries, class_name: "Mar::InventoryEntry", dependent: :restrict_with_error
  has_many :mar_count_lines, class_name: "Mar::CountLine", dependent: :restrict_with_error

  accepts_nested_attributes_for :dosage
  accepts_nested_attributes_for :medication

  validates :prn_min_interval_minutes, :prn_max_doses_per_day, :prn_follow_up_minutes,
    numericality: { only_integer: true, greater_than: 0 }, allow_nil: true
  validates :units_per_dose, numericality: { greater_than: 0 }
  validates :discontinued_reason, presence: true, if: -> { discontinued_at.present? }
  validate :order_locked_after_administration, on: :update

  before_validation :require_inventory_for_controlled

  scope :active_on, ->(date) {
    where(
      "(prescriptions.starts_at IS NULL OR prescriptions.starts_at <= :date) " \
      "AND (prescriptions.ends_at IS NULL OR prescriptions.ends_at >= :date)",
      date: date.to_date,
    )
  }
  scope :active, -> { active_on(Date.current) }
  scope :med_pass_eligible_on, ->(date) { active_on(date).where(discontinued_at: nil) }
  scope :historical, -> { where(ends_at: ...Date.current) }

  scope :includes_associated, -> { includes([:medication, :client, :doctor, :dosage]) }

  scope :controlled, -> { where.not(controlled_schedule: nil) }
  scope :inventory_tracked, -> { where(track_inventory: true) }

  def active_on?(date = Date.current)
    day = date.to_date
    (starts_at.nil? || starts_at <= day) && (ends_at.nil? || ends_at >= day)
  end

  def prn?
    dosage&.freq_period_as_needed? || false
  end

  def scheduled?
    !prn?
  end

  def controlled?
    controlled_schedule.present?
  end

  def discontinued?
    discontinued_at.present?
  end

  def administered?
    mar_administrations.exists?
  end

  def schedule_on(date)
    mar_schedules.find { |schedule| schedule.starts_on <= date && (schedule.ends_on.nil? || schedule.ends_on >= date) }
  end

  def current_schedule
    schedule_on(Mar.time_zone.today)
  end

  def on_hand
    mar_inventory_entries.sum(:quantity)
  end

  private

  def require_inventory_for_controlled
    self.track_inventory = true if controlled?
  end

  def order_locked_after_administration
    return unless mar_administrations.exists?

    locked_changes = changed & LOCKED_ATTRIBUTES
    dosage_changed = dosage&.changed? && dosage.persisted?
    medication_changed = medication&.changed? && medication.persisted?
    return if locked_changes.empty? && !dosage_changed && !medication_changed

    errors.add(:base, :order_locked)
  end
end
