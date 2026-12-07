class CreateClientSupportContacts < ActiveRecord::Migration[8.0]
  def change
    create_table :client_support_contacts, id: :uuid do |t|
      t.references :client, null: false, foreign_key: true, type: :uuid
      t.belongs_to :person, null: false, foreign_key: true, type: :uuid
      t.integer :relationship, null: false, default: 0
      t.integer :priority, null: false, default: 1
      t.boolean :is_emergency, null: false, default: false
      t.text :notes
      t.timestamps
    end

    add_reference :shifts, :support_contact, type: :uuid, null: true, foreign_key: { to_table: :client_support_contacts }
    add_check_constraint :shifts,
      "employee_id IS NOT NULL OR support_contact_id IS NOT NULL",
      name: "shifts_require_assignee"
  end
end
