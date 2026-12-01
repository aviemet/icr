class AddSupportContactToShifts < ActiveRecord::Migration[8.0]
  def change
    add_reference :shifts, :support_contact, type: :uuid, null: true, foreign_key: { to_table: :client_support_contacts }
  end
end
