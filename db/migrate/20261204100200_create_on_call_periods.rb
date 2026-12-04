class CreateOnCallPeriods < ActiveRecord::Migration[8.1]
  def change
    create_table :on_call_periods, id: :uuid do |t|
      t.datetime :starts_at, null: false
      t.datetime :ends_at, null: false
      t.references :employee, null: false, foreign_key: true, type: :uuid
      t.string :phone
      t.string :source, null: false
      t.references :override, foreign_key: { to_table: :on_call_overrides, on_delete: :cascade }, type: :uuid
      t.timestamps
    end

    add_index :on_call_periods, :starts_at, unique: true, where: "source = 'rotation'",
      name: "index_on_call_periods_on_starts_at_rotation_unique"
    add_index :on_call_periods, [:source, :starts_at, :ends_at], name: "index_on_call_periods_on_source_and_span"
  end
end
