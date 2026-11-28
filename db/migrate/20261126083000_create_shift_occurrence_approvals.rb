# frozen_string_literal: true

class CreateShiftOccurrenceApprovals < ActiveRecord::Migration[8.0]
  def change
    create_table :shift_occurrence_approvals, id: :uuid do |t|
      t.references :shift, null: false, foreign_key: true, type: :uuid
      t.datetime :occurrence_starts_at, null: false
      t.datetime :facilitator_approved_at, null: false
      t.timestamps
    end

    add_index :shift_occurrence_approvals,
      [:shift_id, :occurrence_starts_at],
      unique: true,
      name: "index_shift_occurrence_approvals_uniqueness"
  end
end
