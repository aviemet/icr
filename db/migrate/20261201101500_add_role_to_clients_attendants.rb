class AddRoleToClientsAttendants < ActiveRecord::Migration[8.0]
  def change
    add_column :clients_attendants, :role, :integer, null: false, default: 0
  end
end
