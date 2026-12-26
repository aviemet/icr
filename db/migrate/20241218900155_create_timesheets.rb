class CreateTimesheets < ActiveRecord::Migration[8.0]
  def change
    create_table :timesheets, id: :uuid do |t|
      t.integer :status

      t.decimal :total_regular_hours
      t.decimal :total_ot_hours
      t.decimal :total_pto_hours
      t.decimal :total_sick_hours

      t.jsonb :approval_snapshot, null: false, default: {}

      t.date :approved_at

      t.belongs_to :pay_period, null: false, foreign_key: true, type: :uuid, index: false
      t.belongs_to :employee, null: false, foreign_key: true, type: :uuid

      t.timestamps
    end

    add_index :timesheets, [:pay_period_id, :employee_id], unique: true
  end
end
