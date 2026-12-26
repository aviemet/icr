class CreateOnCallLogEntryClients < ActiveRecord::Migration[8.1]
  def change
    create_table :on_call_log_entry_clients, id: :uuid do |t|
      t.references :on_call_log_entry, null: false, foreign_key: { to_table: :on_call_log_entries }, type: :uuid
      t.references :client, null: false, foreign_key: true, type: :uuid
      t.timestamps
    end

    add_index :on_call_log_entry_clients, [:on_call_log_entry_id, :client_id],
      unique: true,
      name: "index_on_call_log_entry_clients_uniqueness"
  end
end
