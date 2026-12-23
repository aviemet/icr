class CreateOnCallLogEntryClients < ActiveRecord::Migration[8.1]
  def up
    create_table :on_call_log_entry_clients, id: :uuid do |t|
      t.references :on_call_log_entry, null: false, foreign_key: { to_table: :on_call_log_entries }, type: :uuid
      t.references :client, null: false, foreign_key: true, type: :uuid
      t.timestamps
    end

    add_index :on_call_log_entry_clients, [:on_call_log_entry_id, :client_id],
      unique: true,
      name: "index_on_call_log_entry_clients_uniqueness"

    execute <<~SQL.squish
      INSERT INTO on_call_log_entry_clients (id, on_call_log_entry_id, client_id, created_at, updated_at)
      SELECT gen_random_uuid(), id, client_id, created_at, updated_at
      FROM on_call_log_entries
      WHERE client_id IS NOT NULL
    SQL

    remove_reference :on_call_log_entries, :client, foreign_key: true, type: :uuid
  end

  def down
    add_reference :on_call_log_entries, :client, foreign_key: true, type: :uuid

    execute <<~SQL.squish
      UPDATE on_call_log_entries
      SET client_id = subquery.client_id
      FROM (
        SELECT DISTINCT ON (on_call_log_entry_id) on_call_log_entry_id, client_id
        FROM on_call_log_entry_clients
        ORDER BY on_call_log_entry_id, created_at ASC
      ) AS subquery
      WHERE on_call_log_entries.id = subquery.on_call_log_entry_id
    SQL

    drop_table :on_call_log_entry_clients
  end
end
