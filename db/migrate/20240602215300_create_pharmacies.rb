class CreatePharmacies < ActiveRecord::Migration[8.1]
  def change
    create_table :pharmacies, id: :uuid do |t|
      t.string :name, null: false
      t.string :phone
      t.string :fax
      t.text :address
      t.text :notes
      t.timestamps
    end
    add_index :pharmacies, :name
  end
end
