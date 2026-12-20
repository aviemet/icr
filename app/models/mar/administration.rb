# == Schema Information
#
# Table name: mar_administrations
#
#  id                   :uuid             not null, primary key
#  administration_mode  :integer          not null
#  amount               :decimal(, )
#  amount_unit          :integer
#  attested_at          :datetime         not null
#  notes                :text
#  occurred_at          :datetime         not null
#  outcome              :integer          not null
#  prn_effectiveness    :integer
#  prn_follow_up_due_at :datetime
#  prn_follow_up_notes  :text
#  prn_followed_up_at   :datetime
#  prn_reason           :text
#  reason               :text
#  route                :integer
#  void_reason          :text
#  voided_at            :datetime
#  created_at           :datetime         not null
#  updated_at           :datetime         not null
#  administered_by_id   :uuid             not null
#  client_id            :uuid             not null
#  dose_id              :uuid
#  prescription_id      :uuid             not null
#  replaces_id          :uuid
#  shift_id             :uuid
#  witness_id           :uuid
#
# Indexes
#
#  index_mar_administrations_on_administered_by_id         (administered_by_id)
#  index_mar_administrations_on_client_id_and_occurred_at  (client_id,occurred_at)
#  index_mar_administrations_on_dose_id                    (dose_id)
#  index_mar_administrations_on_prescription_id            (prescription_id)
#  index_mar_administrations_on_prn_follow_up_due_at       (prn_follow_up_due_at) WHERE ((prn_followed_up_at IS NULL) AND (voided_at IS NULL))
#  index_mar_administrations_on_replaces_id                (replaces_id)
#  index_mar_administrations_on_shift_id                   (shift_id)
#  index_mar_administrations_on_witness_id                 (witness_id)
#
# Foreign Keys
#
#  fk_rails_...  (administered_by_id => employees.id)
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (dose_id => mar_doses.id)
#  fk_rails_...  (prescription_id => prescriptions.id)
#  fk_rails_...  (replaces_id => mar_administrations.id)
#  fk_rails_...  (shift_id => shifts.id)
#  fk_rails_...  (witness_id => employees.id)
#
class Mar::Administration < ApplicationRecord
  resourcify

  encrypts :reason
  encrypts :prn_reason
  encrypts :notes
  encrypts :prn_follow_up_notes
  encrypts :void_reason

  MUTABLE_ATTRIBUTES = %w[
    voided_at
    void_reason
    prn_effectiveness
    prn_follow_up_notes
    prn_followed_up_at
    updated_at
  ].freeze

  enum :outcome, {
    given: 0,
    refused: 1,
    held: 2,
    not_available: 3,
    client_away: 4,
  }, prefix: true

  enum :administration_mode, Prescription.administration_modes, prefix: :mode
  enum :amount_unit, Dosage.amount_units, prefix: true
  enum :route, Dosage.administration_methods, prefix: true
  enum :prn_effectiveness, { effective: 0, partially_effective: 1, not_effective: 2 }, prefix: true

  belongs_to :dose, class_name: "Mar::Dose", optional: true, inverse_of: :administrations
  belongs_to :prescription
  belongs_to :client
  belongs_to :administered_by, class_name: "Employee"
  belongs_to :shift, optional: true
  belongs_to :witness, class_name: "Employee", optional: true
  belongs_to :replaces, class_name: "Mar::Administration", optional: true

  has_one :replacement, class_name: "Mar::Administration", foreign_key: :replaces_id, inverse_of: :replaces,
    dependent: :restrict_with_error
  has_many :inventory_entries, class_name: "Mar::InventoryEntry", inverse_of: :administration,
    dependent: :restrict_with_error

  validates :outcome, :occurred_at, :attested_at, :administration_mode, presence: true
  validates :reason, presence: true, unless: :outcome_given?
  validates :void_reason, presence: true, if: :voided?

  before_update :restrict_to_mutable_attributes
  before_destroy :prevent_destroy

  scope :effective, -> { where(voided_at: nil) }
  scope :prn, -> { where(dose_id: nil) }
  scope :ordered, -> { order(:occurred_at) }
  scope :awaiting_prn_follow_up_at, ->(time) {
    effective.prn.outcome_given.where(prn_followed_up_at: nil).where(prn_follow_up_due_at: ..time)
  }
  scope :includes_board, -> {
    includes(:dose, { administered_by: :person }, { witness: :person }, prescription: [:medication, :dosage])
  }

  def effective?
    voided_at.nil?
  end

  def voided?
    voided_at.present?
  end

  def prn?
    dose_id.nil?
  end

  def late?
    dose.present? && occurred_at > dose.window_ends_at
  end

  private

  def restrict_to_mutable_attributes
    if voided_at_in_database.present? || (changed - MUTABLE_ATTRIBUTES).any?
      errors.add(:base, :immutable)
      throw(:abort)
    end
  end

  def prevent_destroy
    errors.add(:base, :undeletable)
    throw(:abort)
  end
end
