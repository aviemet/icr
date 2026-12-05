class CreateOnCallLogEntries < ActiveRecord::Migration[8.1]
  def change
    create_table :on_call_log_entries, id: :uuid do |t|
      t.datetime :occurred_at, null: false
      t.references :on_call_period, null: false, foreign_key: { to_table: :on_call_periods }, type: :uuid
      t.references :client, foreign_key: true, type: :uuid
      t.references :incident_report, foreign_key: true, type: :uuid
      t.references :caller_employee, foreign_key: { to_table: :employees }, type: :uuid
      t.string :caller_name, null: false
      t.text :summary, null: false
      t.text :action_taken
      t.timestamps
    end
  end
end
