class AddUnitsPerDoseToPrescriptions < ActiveRecord::Migration[8.1]
  def change
    add_column :prescriptions, :units_per_dose, :decimal, null: false, default: 1
  end
end
