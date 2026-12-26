class CreateAddresses < ActiveRecord::Migration[8.0]
  def change
    create_table :addresses, id: :uuid do |t|
      t.string :name
      t.string :address, null: false
      t.string :address_2
      t.string :city
      t.string :region
      t.integer :country
      t.string :postal
      t.text :notes
      t.decimal :latitude, precision: 10, scale: 7
      t.decimal :longitude, precision: 10, scale: 7
      t.datetime :geocoded_at

      t.belongs_to :category, null: false, foreign_key: true, type: :uuid

      t.timestamps
    end
  end
end
