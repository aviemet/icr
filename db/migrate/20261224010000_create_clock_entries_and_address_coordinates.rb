class CreateClockEntriesAndAddressCoordinates < ActiveRecord::Migration[8.1]
  def change
    change_table :addresses, bulk: true do |t|
      t.decimal :latitude, precision: 10, scale: 7
      t.decimal :longitude, precision: 10, scale: 7
      t.datetime :geocoded_at
    end

    create_table :clock_entries, id: :uuid do |t|
      t.references :shift, type: :uuid, null: false, foreign_key: true, index: { unique: true }
      t.references :employee, type: :uuid, null: false, foreign_key: true

      t.datetime :clocked_in_at
      t.datetime :clock_in_recorded_at
      t.decimal :clock_in_lat, precision: 10, scale: 7
      t.decimal :clock_in_lng, precision: 10, scale: 7
      t.decimal :clock_in_accuracy_m, precision: 10, scale: 2
      t.decimal :clock_in_distance_m, precision: 10, scale: 2
      t.string :clock_in_source, null: false, default: "gps"
      t.string :clock_in_geofence_status, null: false, default: "unavailable"

      t.datetime :clocked_out_at
      t.datetime :clock_out_recorded_at
      t.decimal :clock_out_lat, precision: 10, scale: 7
      t.decimal :clock_out_lng, precision: 10, scale: 7
      t.decimal :clock_out_accuracy_m, precision: 10, scale: 2
      t.decimal :clock_out_distance_m, precision: 10, scale: 2
      t.string :clock_out_source
      t.string :clock_out_geofence_status

      t.string :status, null: false, default: "clocked_in"
      t.integer :variance_minutes
      t.text :employee_note
      t.string :revision_reason_code
      t.datetime :reconciled_starts_at
      t.datetime :reconciled_ends_at
      t.datetime :verified_at

      t.timestamps
    end

    add_index :clock_entries, :status
    add_index :clock_entries, [:employee_id, :clocked_in_at]
  end
end
