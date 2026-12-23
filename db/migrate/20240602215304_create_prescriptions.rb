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

      t.timestamps
    end
  end
end
