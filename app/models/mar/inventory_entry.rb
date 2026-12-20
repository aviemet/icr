# == Schema Information
#
# Table name: mar_inventory_entries
#
#  id                :uuid             not null, primary key
#  balance_after     :decimal(, )      not null
#  kind              :integer          not null
#  occurred_at       :datetime         not null
#  quantity          :decimal(, )      not null
#  reason            :text
#  source            :string
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  administration_id :uuid
#  count_line_id     :uuid
#  performed_by_id   :uuid             not null
#  prescription_id   :uuid             not null
#  witness_id        :uuid
#
# Indexes
#
#  index_mar_inventory_entries_on_administration_id  (administration_id)
#  index_mar_inventory_entries_on_count_line_id      (count_line_id)
#  index_mar_inventory_entries_on_performed_by_id    (performed_by_id)
#  index_mar_inventory_entries_on_prescription_id    (prescription_id)
#  index_mar_inventory_entries_on_witness_id         (witness_id)
#
# Foreign Keys
#
#  fk_rails_...  (administration_id => mar_administrations.id)
#  fk_rails_...  (count_line_id => mar_count_lines.id)
#  fk_rails_...  (performed_by_id => employees.id)
#  fk_rails_...  (prescription_id => prescriptions.id)
#  fk_rails_...  (witness_id => employees.id)
#
class Mar::InventoryEntry < ApplicationRecord
  resourcify

  encrypts :reason

  enum :kind, {
    received: 0,
    administered: 1,
    wasted: 2,
    returned: 3,
    destroyed: 4,
    adjustment: 5,
    count_correction: 6,
    void_reversal: 7,
  }, prefix: true

  WITNESSED_KINDS = %w[wasted returned destroyed adjustment count_correction].freeze

  belongs_to :prescription
  belongs_to :performed_by, class_name: "Employee"
  belongs_to :witness, class_name: "Employee", optional: true
  belongs_to :administration, class_name: "Mar::Administration", optional: true, inverse_of: :inventory_entries
  belongs_to :count_line, class_name: "Mar::CountLine", optional: true

  validates :kind, :quantity, :balance_after, :occurred_at, presence: true
  validates :balance_after, numericality: { greater_than_or_equal_to: 0 }
  validates :reason, presence: true, if: -> { WITNESSED_KINDS.include?(kind) }

  scope :ledger_order, -> { order(:created_at, :id) }

  def readonly?
    persisted? || super
  end

  before_destroy { throw(:abort) }
end
