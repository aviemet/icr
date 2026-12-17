# frozen_string_literal: true

class RenameEmployeeSupportContactsToEmergencyContacts < ActiveRecord::Migration[8.1]
  def up
    rename_table :employee_support_contacts, :employee_emergency_contacts

    add_column :employee_emergency_contacts, :relationship_text, :string

    execute <<~SQL.squish
      UPDATE employee_emergency_contacts
      SET relationship_text = CASE relationship
        WHEN 0 THEN 'Emergency'
        WHEN 1 THEN 'Family'
        WHEN 2 THEN 'Other'
        ELSE NULL
      END
    SQL

    remove_column :employee_emergency_contacts, :relationship
    rename_column :employee_emergency_contacts, :relationship_text, :relationship
    remove_column :employee_emergency_contacts, :is_emergency
  end

  def down
    change_table :employee_emergency_contacts, bulk: true do |table|
      table.boolean :is_emergency, null: false, default: false
      table.integer :relationship_int, null: false, default: 0
    end

    execute <<~SQL.squish
      UPDATE employee_emergency_contacts
      SET relationship_int = CASE relationship
        WHEN 'Emergency' THEN 0
        WHEN 'Family' THEN 1
        WHEN 'Other' THEN 2
        ELSE 0
      END,
      is_emergency = (relationship = 'Emergency')
    SQL

    remove_column :employee_emergency_contacts, :relationship
    rename_column :employee_emergency_contacts, :relationship_int, :relationship

    rename_table :employee_emergency_contacts, :employee_support_contacts
  end
end
