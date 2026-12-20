# == Schema Information
#
# Table name: mar_count_lines
#
#  id                 :uuid             not null, primary key
#  counted            :decimal(, )      not null
#  discrepancy        :decimal(, )      default(0.0), not null
#  expected           :decimal(, )      not null
#  explanation        :text
#  resolution         :text
#  resolved_at        :datetime
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  count_id           :uuid             not null
#  incident_report_id :uuid
#  prescription_id    :uuid             not null
#
# Indexes
#
#  index_mar_count_lines_on_count_id            (count_id)
#  index_mar_count_lines_on_incident_report_id  (incident_report_id)
#  index_mar_count_lines_on_prescription_id     (prescription_id)
#
# Foreign Keys
#
#  fk_rails_...  (count_id => mar_counts.id)
#  fk_rails_...  (incident_report_id => incident_reports.id)
#  fk_rails_...  (prescription_id => prescriptions.id)
#
class Mar::CountLine < ApplicationRecord
  encrypts :explanation
  encrypts :resolution

  MUTABLE_ATTRIBUTES = %w[resolved_at resolution incident_report_id updated_at].freeze

  belongs_to :count, class_name: "Mar::Count", inverse_of: :lines
  belongs_to :prescription
  belongs_to :incident_report, optional: true

  has_many :inventory_entries, class_name: "Mar::InventoryEntry", inverse_of: :count_line,
    dependent: :restrict_with_error

  validates :expected, :counted, presence: true
  validates :explanation, presence: true, if: :discrepancy?
  validates :resolution, presence: true, if: :resolved?

  before_validation :compute_discrepancy
  before_update :restrict_to_mutable_attributes
  before_destroy { throw(:abort) }

  scope :with_discrepancy, -> { where.not(discrepancy: 0) }
  scope :unresolved, -> { with_discrepancy.where(resolved_at: nil) }

  def discrepancy?
    discrepancy.to_d.nonzero?.present?
  end

  def resolved?
    resolved_at.present?
  end

  private

  def compute_discrepancy
    return if counted.nil? || expected.nil?

    self.discrepancy = counted.to_d - expected.to_d
  end

  def restrict_to_mutable_attributes
    return if (changed - MUTABLE_ATTRIBUTES).empty? && resolved_at_in_database.nil?

    errors.add(:base, :immutable)
    throw(:abort)
  end
end
