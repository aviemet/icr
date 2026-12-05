class ReshapeShiftTemplatesForWeeklyPatterns < ActiveRecord::Migration[8.1]
  def up
    change_table :shift_templates, bulk: true do |table|
      table.remove :frequency, :start_date, :end_date, :active
    end

    add_reference :shift_template_entries, :service_type, type: :uuid, foreign_key: true
    change_column_null :shift_template_entries, :employee_id, true

    regular = select_value("SELECT id FROM service_types WHERE slug = 'regular' LIMIT 1")
    if regular
      execute("UPDATE shift_template_entries SET service_type_id = '#{regular}' WHERE service_type_id IS NULL")
    end

    change_column_null :shift_template_entries, :service_type_id, false
  end

  def down
    change_column_null :shift_template_entries, :service_type_id, true
    remove_reference :shift_template_entries, :service_type, foreign_key: true
    change_column_null :shift_template_entries, :employee_id, false

    change_table :shift_templates, bulk: true do |table|
      table.integer :frequency
      table.date :start_date
      table.date :end_date
      table.boolean :active, default: true, null: false
    end
  end
end
