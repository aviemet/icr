class CreateShiftTemplateEntryClients < ActiveRecord::Migration[8.0]
  def change
    create_table :shift_template_entry_clients, id: :uuid do |t|
      t.references :shift_template_entry, null: false, foreign_key: true, type: :uuid
      t.references :client, null: false, foreign_key: true, type: :uuid
      t.timestamps
    end
    add_index :shift_template_entry_clients,
      [:shift_template_entry_id, :client_id],
      unique: true,
      name: "index_shift_template_entry_clients_on_entry_and_client"
  end
end
