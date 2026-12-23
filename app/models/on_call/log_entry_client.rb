# == Schema Information
#
# Table name: on_call_log_entry_clients
#
#  id                   :uuid             not null, primary key
#  created_at           :datetime         not null
#  updated_at           :datetime         not null
#  client_id            :uuid             not null
#  on_call_log_entry_id :uuid             not null
#
# Indexes
#
#  index_on_call_log_entry_clients_on_client_id             (client_id)
#  index_on_call_log_entry_clients_on_on_call_log_entry_id  (on_call_log_entry_id)
#  index_on_call_log_entry_clients_uniqueness               (on_call_log_entry_id,client_id) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (on_call_log_entry_id => on_call_log_entries.id)
#
class OnCall::LogEntryClient < ApplicationRecord
  self.table_name = "on_call_log_entry_clients"

  belongs_to :on_call_log_entry, class_name: "OnCall::LogEntry"
  belongs_to :client

  validates :client_id, uniqueness: { scope: :on_call_log_entry_id }
end
