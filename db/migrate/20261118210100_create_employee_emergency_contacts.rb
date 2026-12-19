class CreateEmployeeEmergencyContacts < ActiveRecord::Migration[8.0]
  def change
    create_table :employee_emergency_contacts, id: :uuid do |t|
      t.references :employee, null: false, foreign_key: true, type: :uuid
      t.belongs_to :person, null: false, foreign_key: true, type: :uuid
      t.string :relationship
      t.integer :priority, null: false, default: 1
      t.text :notes
      t.timestamps
    end
  end
end
