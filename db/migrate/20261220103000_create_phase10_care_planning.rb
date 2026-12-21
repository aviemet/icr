class CreatePhase10CarePlanning < ActiveRecord::Migration[8.0]
  def change
    create_table :isp_templates, id: :uuid do |t|
      t.string :name, null: false
      t.string :slug, null: false
      t.text :description
      t.integer :review_cadence, null: false, default: 0
      t.boolean :active, null: false, default: true
      t.integer :position, null: false, default: 0

      t.timestamps
    end

    add_index :isp_templates, :slug, unique: true
    add_index :isp_templates, :name, unique: true
    add_index :isp_templates, :active

    create_table :isp_template_objectives, id: :uuid do |t|
      t.references :isp_template, null: false, foreign_key: true, type: :uuid
      t.string :title, null: false
      t.string :category
      t.text :description
      t.integer :position, null: false, default: 0

      t.timestamps
    end

    create_table :client_isps, id: :uuid do |t|
      t.references :client, null: false, foreign_key: true, type: :uuid
      t.references :isp_template, foreign_key: { on_delete: :nullify }, type: :uuid
      t.string :title, null: false
      t.integer :status, null: false, default: 0
      t.date :starts_on
      t.date :ends_on
      t.integer :review_cadence, null: false, default: 0
      t.date :next_review_on
      t.text :person_centered_summary
      t.text :strengths_and_preferences
      t.text :notes

      t.timestamps
    end

    add_index :client_isps, [:client_id, :status]

    create_table :client_isp_objectives, id: :uuid do |t|
      t.references :client_isp, null: false, foreign_key: true, type: :uuid
      t.string :title, null: false
      t.string :category
      t.integer :status, null: false, default: 0
      t.date :target_date
      t.integer :position, null: false, default: 0
      t.text :description
      t.text :progress_notes

      t.timestamps
    end

    create_table :client_isp_reviews, id: :uuid do |t|
      t.references :client_isp, null: false, foreign_key: true, type: :uuid
      t.date :reviewed_on, null: false
      t.string :quarter_label
      t.integer :status, null: false, default: 0
      t.date :next_review_on
      t.text :summary
      t.text :attendees

      t.timestamps
    end

    create_table :client_service_logs, id: :uuid do |t|
      t.references :client, null: false, foreign_key: true, type: :uuid
      t.integer :log_type, null: false, default: 0
      t.date :occurred_on, null: false
      t.string :title, null: false
      t.integer :status, null: false, default: 0
      t.date :follow_up_on
      t.text :summary
      t.text :action_items

      t.timestamps
    end

    add_index :client_service_logs, [:client_id, :log_type]
    add_index :client_service_logs, [:client_id, :occurred_on]

    create_table :client_sop_guides, id: :uuid do |t|
      t.references :client, null: false, foreign_key: true, type: :uuid, index: { unique: true }
      t.date :reviewed_on
      t.text :routines
      t.text :transfers
      t.text :devices
      t.text :emergency_packs
      t.text :additional_notes

      t.timestamps
    end

    create_table :client_appointments, id: :uuid do |t|
      t.references :client, null: false, foreign_key: true, type: :uuid
      t.references :doctor, foreign_key: { on_delete: :nullify }, type: :uuid
      t.references :incident_report, foreign_key: { on_delete: :nullify }, type: :uuid
      t.datetime :appointment_at, null: false
      t.string :location
      t.string :specialty
      t.integer :status, null: false, default: 0
      t.date :follow_up_on
      t.text :staff_reason
      t.text :staff_questions
      t.text :staff_observations
      t.text :staff_accompanied_by
      t.text :clinician_findings
      t.text :clinician_recommendations
      t.text :medication_changes
      t.text :follow_up_instructions

      t.timestamps
    end

    add_index :client_appointments, [:client_id, :appointment_at]
  end
end
