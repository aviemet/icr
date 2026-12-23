class AddClientAndStructureToShiftNotes < ActiveRecord::Migration[8.1]
  def up
    add_reference :shift_notes, :client, foreign_key: true, type: :uuid, index: true
    change_table :shift_notes, bulk: true do |t|
      t.text :client_response
      t.boolean :concern_reported, null: false, default: false
      t.text :follow_up_notes
    end

    remove_index :shift_notes, :shift_id, name: "index_shift_notes_on_shift_id"
    add_index :shift_notes, :shift_id
    add_index :shift_notes, [:shift_id, :client_id], unique: true, name: "index_shift_notes_on_shift_id_and_client_id"
    add_index :shift_notes, :shift_id, unique: true, where: "client_id IS NULL", name: "index_shift_notes_on_shift_id_without_client"

    execute <<~SQL.squish
      UPDATE shift_notes
      SET client_id = single_client.client_id
      FROM (
        SELECT shifts.id AS shift_id, MIN(event_participants.participant_id::text)::uuid AS client_id
        FROM shifts
        INNER JOIN event_participants
          ON event_participants.calendar_event_id = shifts.calendar_event_id
          AND event_participants.participant_type = 'Client'
        GROUP BY shifts.id
        HAVING COUNT(DISTINCT event_participants.participant_id) = 1
      ) AS single_client
      WHERE shift_notes.shift_id = single_client.shift_id
    SQL
  end

  def down
    execute <<~SQL.squish
      DELETE FROM shift_notes
      WHERE client_id IS NOT NULL
        AND id NOT IN (
          SELECT DISTINCT ON (shift_id) id FROM shift_notes ORDER BY shift_id, created_at ASC
        )
    SQL

    remove_index :shift_notes, name: "index_shift_notes_on_shift_id_without_client"
    remove_index :shift_notes, name: "index_shift_notes_on_shift_id_and_client_id"
    remove_index :shift_notes, :shift_id
    add_index :shift_notes, :shift_id, unique: true

    change_table :shift_notes, bulk: true do |t|
      t.remove :follow_up_notes
      t.remove :concern_reported
      t.remove :client_response
    end
    remove_reference :shift_notes, :client, foreign_key: true, type: :uuid, index: true
  end
end
