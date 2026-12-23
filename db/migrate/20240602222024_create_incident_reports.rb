class CreateIncidentReports < ActiveRecord::Migration[8.0]
  def change
    create_table :incident_reports, id: :uuid do |t|
      t.string :report_type, null: false, default: "sir", index: true
      t.datetime :occurred_at
      t.datetime :reported_at
      t.datetime :agency_notified_at
      t.text :location
      t.text :description

      t.belongs_to :client, type: :uuid, null: false, foreign_key: true
      t.belongs_to :doctor, type: :uuid, null: true, foreign_key: true
      t.belongs_to :reported_to, type: :uuid, null: false, foreign_key: { to_table: :people }
      t.belongs_to :reported_by, type: :uuid, null: false, foreign_key: { to_table: :people }
      t.belongs_to :category, null: false, foreign_key: true, type: :uuid
      t.belongs_to :regional_center, type: :uuid, null: true, foreign_key: true

      t.string :incident_types, array: true, default: [], null: false
      t.string :sir_form_code
      t.string :sir_form_revision
      t.text :sir_answers
      t.text :sir_form_snapshot
      t.text :fir_details
      t.datetime :finalized_at

      t.timestamps
    end
  end
end
