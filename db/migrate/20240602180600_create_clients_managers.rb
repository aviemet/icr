class CreateClientsManagers < ActiveRecord::Migration[8.0]
  def change
    create_table :clients_managers, id: :uuid do |t|
      t.belongs_to :manager, type: :uuid, null: false, foreign_key: { to_table: :employees }
      t.belongs_to :client, type: :uuid, null: false, foreign_key: true
      t.datetime :starts_at, null: false
      t.datetime :ends_at

      t.timestamps
    end

    add_index :clients_managers, [:manager_id, :client_id],
      name: "index_clients_managers_unique_relationship",
      unique: true,
      where: "ends_at IS NULL"

    add_index :clients_managers, :client_id,
      unique: true,
      where: "ends_at IS NULL",
      name: "index_clients_managers_one_active_per_client"
  end
end
