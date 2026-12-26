class CreateShiftNotes < ActiveRecord::Migration[8.1]
  def change
    create_table :shift_notes, id: :uuid do |t|
      t.references :shift, null: false, foreign_key: true, type: :uuid
      t.references :client, foreign_key: true, type: :uuid
      t.text :body
      t.text :client_response
      t.boolean :concern_reported, null: false, default: false
      t.text :follow_up_notes
      t.string :status, null: false, default: "draft"
      t.datetime :submitted_at
      t.timestamps
    end

    add_index :shift_notes, :status
    add_index :shift_notes, [:shift_id, :client_id], unique: true
    add_index :shift_notes, :shift_id, unique: true, where: "client_id IS NULL", name: "index_shift_notes_on_shift_id_without_client"
  end
end
