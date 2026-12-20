# == Schema Information
#
# Table name: mar_counts
#
#  id            :uuid             not null, primary key
#  notes         :text
#  occurred_at   :datetime         not null
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#  client_id     :uuid             not null
#  counted_by_id :uuid             not null
#  shift_id      :uuid
#  witness_id    :uuid             not null
#
# Indexes
#
#  index_mar_counts_on_client_id      (client_id)
#  index_mar_counts_on_counted_by_id  (counted_by_id)
#  index_mar_counts_on_shift_id       (shift_id)
#  index_mar_counts_on_witness_id     (witness_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (counted_by_id => employees.id)
#  fk_rails_...  (shift_id => shifts.id)
#  fk_rails_...  (witness_id => employees.id)
#
class Mar::CountSerializer < ApplicationSerializer
  object_as :count, model: "Mar::Count"

  attributes(
    :client_id,
    :counted_by_id,
    :witness_id,
    :shift_id,
    :occurred_at,
    :notes,
  )
end
