# == Schema Information
#
# Table name: shift_template_entry_clients
#
#  id                      :uuid             not null, primary key
#  created_at              :datetime         not null
#  updated_at              :datetime         not null
#  client_id               :uuid             not null
#  shift_template_entry_id :uuid             not null
#
# Indexes
#
#  index_shift_template_entry_clients_on_client_id                (client_id)
#  index_shift_template_entry_clients_on_entry_and_client         (shift_template_entry_id,client_id) UNIQUE
#  index_shift_template_entry_clients_on_shift_template_entry_id  (shift_template_entry_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (shift_template_entry_id => shift_template_entries.id)
#
class ShiftTemplateEntryClient < ApplicationRecord
  belongs_to :shift_template_entry
  belongs_to :client

  validates :client_id, uniqueness: { scope: :shift_template_entry_id }
end
