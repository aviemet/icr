# frozen_string_literal: true

class CreateShiftOccurrenceOverrides < ActiveRecord::Migration[8.0]
  def change
    create_table :shift_occurrence_overrides, id: :uuid do |t|
      t.references :shift, null: false, foreign_key: true, type: :uuid
      t.datetime :occurrence_starts_at, null: false
      t.boolean :ihss, null: true # rubocop:disable Rails/ThreeStateBooleanColumn
      t.decimal :ihss_hours, precision: 6, scale: 2
      t.decimal :mileage, precision: 8, scale: 2
      t.references :service_type, null: true, foreign_key: true, type: :uuid
      t.timestamps
    end

    add_index :shift_occurrence_overrides,
      [:shift_id, :occurrence_starts_at],
      unique: true,
      name: "index_shift_occurrence_overrides_uniqueness"
  end
end
