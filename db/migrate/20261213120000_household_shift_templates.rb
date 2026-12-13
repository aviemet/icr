class HouseholdShiftTemplates < ActiveRecord::Migration[8.0]
  def up
    change_column_null :shift_templates, :client_id, true
    add_reference :shift_templates, :household, type: :uuid, foreign_key: true, index: true
    add_check_constraint :shift_templates,
      "(client_id IS NOT NULL AND household_id IS NULL) OR (client_id IS NULL AND household_id IS NOT NULL)",
      name: "shift_templates_owner_present"

    create_table :shift_template_entry_clients, id: :uuid do |t|
      t.references :shift_template_entry, null: false, foreign_key: true, type: :uuid
      t.references :client, null: false, foreign_key: true, type: :uuid
      t.timestamps
    end
    add_index :shift_template_entry_clients,
      [:shift_template_entry_id, :client_id],
      unique: true,
      name: "index_shift_template_entry_clients_on_entry_and_client"

    execute <<~SQL.squish
      INSERT INTO shift_template_entry_clients (id, shift_template_entry_id, client_id, created_at, updated_at)
      SELECT gen_random_uuid(), shift_template_entries.id, shift_templates.client_id, NOW(), NOW()
      FROM shift_template_entries
      INNER JOIN shift_templates ON shift_templates.id = shift_template_entries.shift_template_id
      WHERE shift_templates.client_id IS NOT NULL
    SQL
  end

  def down
    drop_table :shift_template_entry_clients
    remove_check_constraint :shift_templates, name: "shift_templates_owner_present"
    remove_reference :shift_templates, :household, foreign_key: true
    change_column_null :shift_templates, :client_id, false
  end
end
