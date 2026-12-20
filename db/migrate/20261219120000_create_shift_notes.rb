class CreateShiftNotes < ActiveRecord::Migration[8.1]
  def change
    create_table :shift_notes, id: :uuid do |t|
      t.references :shift, null: false, foreign_key: true, type: :uuid, index: { unique: true }
      t.text :body
      t.string :status, null: false, default: "draft"
      t.datetime :submitted_at
      t.timestamps
    end

    add_index :shift_notes, :status
  end
end
