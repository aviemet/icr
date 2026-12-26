class CreatePrescriptions < ActiveRecord::Migration[8.0]
  def change
    create_table :prescriptions, id: :uuid do |t|
      t.belongs_to :medication, type: :uuid, null: false, foreign_key: true
      t.belongs_to :client, type: :uuid, null: false, foreign_key: true
      t.date :starts_at
      t.date :ends_at
      t.belongs_to :doctor, type: :uuid, null: false, foreign_key: true
      t.belongs_to :dosage, type: :uuid, null: false, foreign_key: true
      t.decimal :units_per_dose, null: false, default: 1
      t.integer :administration_mode, null: false, default: 0
      t.integer :controlled_schedule
      t.boolean :track_inventory, null: false, default: false
      t.text :prn_indication
      t.integer :prn_min_interval_minutes
      t.integer :prn_max_doses_per_day
      t.integer :prn_follow_up_minutes
      t.text :instructions
      t.text :rx_number
      t.references :pharmacy, type: :uuid, foreign_key: true
      t.datetime :discontinued_at
      t.text :discontinued_reason
      t.references :replaces, type: :uuid, foreign_key: { to_table: :prescriptions }

      t.timestamps
    end
  end
end
