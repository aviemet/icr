class CreateShiftSchedulingNotices < ActiveRecord::Migration[8.1]
  def change
    create_table :shift_scheduling_notices, id: :uuid do |t|
      t.references :shift, null: false, foreign_key: true, type: :uuid, index: { unique: true }
      t.string :kinds, array: true, null: false, default: []
      t.text :explanation, null: false
      t.integer :gap_minutes
      t.decimal :overtime_hours, precision: 8, scale: 2
      t.decimal :double_time_hours, precision: 8, scale: 2
      t.references :created_by, null: false, foreign_key: { to_table: :users }, type: :uuid
      t.datetime :acknowledged_at
      t.references :acknowledged_by, foreign_key: { to_table: :users }, type: :uuid
      t.timestamps
    end

    add_index :shift_scheduling_notices, :kinds, using: :gin
    add_index :shift_scheduling_notices, :acknowledged_at
  end
end
