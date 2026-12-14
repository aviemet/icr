class CreateShiftTemplates < ActiveRecord::Migration[8.0]
  def change
    create_table :shift_templates, id: :uuid do |t|
      t.string :name

      t.belongs_to :client, null: true, foreign_key: true, type: :uuid
      t.belongs_to :household, null: true, foreign_key: true, type: :uuid

      t.timestamps
    end

    add_check_constraint :shift_templates,
      "(client_id IS NOT NULL AND household_id IS NULL) OR (client_id IS NULL AND household_id IS NOT NULL)",
      name: "shift_templates_owner_present"
  end
end
