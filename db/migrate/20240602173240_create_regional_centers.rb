class CreateRegionalCenters < ActiveRecord::Migration[8.0]
  def change
    create_table :regional_centers, id: :uuid do |t|
      t.string :code, null: false
      t.string :name, null: false
      t.boolean :active, null: false, default: true

      t.timestamps
    end

    add_index :regional_centers, :code, unique: true
    add_index :regional_centers, :active
  end
end
