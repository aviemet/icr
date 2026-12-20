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
class Mar::InventoryEntrySerializer < ApplicationSerializer
  object_as :inventory_entry, model: "Mar::InventoryEntry"

  attributes(
    :prescription_id,
    :kind,
    :quantity,
    :balance_after,
    :performed_by_id,
    :witness_id,
    :administration_id,
    :count_line_id,
    :source,
    :reason,
    :occurred_at,
  )
end
