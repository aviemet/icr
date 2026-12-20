class CreateMedicationAdministration < ActiveRecord::Migration[8.1]
  def change
    create_table :pharmacies, id: :uuid do |t|
      t.string :name, null: false
      t.string :phone
      t.string :fax
      t.text :address
      t.text :notes
      t.timestamps
    end
    add_index :pharmacies, :name

    change_table :prescriptions, bulk: true do |t|
      t.integer :administration_mode, null: false, default: 0
      t.integer :controlled_schedule
      t.boolean :track_inventory, null: false, default: false
      t.text :prn_indication
      t.integer :prn_min_interval_minutes
      t.integer :prn_max_doses_per_day
      t.integer :prn_follow_up_minutes
      t.text :instructions
      t.text :rx_number
      t.references :pharmacy, type: :uuid, foreign_key: true
      t.datetime :discontinued_at
      t.text :discontinued_reason
      t.references :replaces, type: :uuid, foreign_key: { to_table: :prescriptions }
    end

    create_table :mar_schedules, id: :uuid do |t|
      t.references :prescription, type: :uuid, null: false, foreign_key: true
      t.string :times_of_day, array: true, null: false, default: []
      t.integer :days_of_week, array: true
      t.date :starts_on, null: false
      t.date :ends_on
      t.integer :window_before_minutes, null: false
      t.integer :window_after_minutes, null: false
      t.timestamps
    end

    create_table :mar_doses, id: :uuid do |t|
      t.references :prescription, type: :uuid, null: false, foreign_key: true
      t.references :schedule, type: :uuid, null: false, foreign_key: { to_table: :mar_schedules }
      t.references :client, type: :uuid, null: false, foreign_key: true, index: false
      t.datetime :due_at, null: false
      t.datetime :window_starts_at, null: false
      t.datetime :window_ends_at, null: false
      t.integer :status, null: false, default: 0
      t.integer :escalation_level, null: false, default: 0
      t.datetime :resolved_at
      t.text :review_notes
      t.datetime :reviewed_at
      t.references :incident_report, type: :uuid, foreign_key: true
      t.references :hospital_visit, type: :uuid, foreign_key: { to_table: :client_hospital_visits }
      t.timestamps
    end
    add_index :mar_doses, [:schedule_id, :due_at], unique: true
    add_index :mar_doses, [:client_id, :due_at]
    add_index :mar_doses, [:status, :window_ends_at]

    create_table :mar_administrations, id: :uuid do |t|
      t.references :dose, type: :uuid, foreign_key: { to_table: :mar_doses }
      t.references :prescription, type: :uuid, null: false, foreign_key: true
      t.references :client, type: :uuid, null: false, foreign_key: true, index: false
      t.references :administered_by, type: :uuid, null: false, foreign_key: { to_table: :employees }
      t.references :shift, type: :uuid, foreign_key: true
      t.integer :outcome, null: false
      t.datetime :occurred_at, null: false
      t.integer :administration_mode, null: false
      t.decimal :amount
      t.integer :amount_unit
      t.integer :route
      t.text :reason
      t.text :prn_reason
      t.text :notes
      t.datetime :prn_follow_up_due_at
      t.integer :prn_effectiveness
      t.text :prn_follow_up_notes
      t.datetime :prn_followed_up_at
      t.references :witness, type: :uuid, foreign_key: { to_table: :employees }
      t.datetime :attested_at, null: false
      t.datetime :voided_at
      t.text :void_reason
      t.references :replaces, type: :uuid, foreign_key: { to_table: :mar_administrations }
      t.timestamps
    end
    add_index :mar_administrations, [:client_id, :occurred_at]
    add_index :mar_administrations, :prn_follow_up_due_at, where: "prn_followed_up_at IS NULL AND voided_at IS NULL"

    create_table :mar_counts, id: :uuid do |t|
      t.references :client, type: :uuid, null: false, foreign_key: true
      t.references :counted_by, type: :uuid, null: false, foreign_key: { to_table: :employees }
      t.references :witness, type: :uuid, null: false, foreign_key: { to_table: :employees }
      t.references :shift, type: :uuid, foreign_key: true
      t.datetime :occurred_at, null: false
      t.text :notes
      t.timestamps
    end

    create_table :mar_count_lines, id: :uuid do |t|
      t.references :count, type: :uuid, null: false, foreign_key: { to_table: :mar_counts }
      t.references :prescription, type: :uuid, null: false, foreign_key: true
      t.decimal :expected, null: false
      t.decimal :counted, null: false
      t.decimal :discrepancy, null: false, default: 0
      t.text :explanation
      t.datetime :resolved_at
      t.text :resolution
      t.references :incident_report, type: :uuid, foreign_key: true
      t.timestamps
    end

    create_table :mar_inventory_entries, id: :uuid do |t|
      t.references :prescription, type: :uuid, null: false, foreign_key: true
      t.integer :kind, null: false
      t.decimal :quantity, null: false
      t.decimal :balance_after, null: false
      t.references :performed_by, type: :uuid, null: false, foreign_key: { to_table: :employees }
      t.references :witness, type: :uuid, foreign_key: { to_table: :employees }
      t.references :administration, type: :uuid, foreign_key: { to_table: :mar_administrations }
      t.references :count_line, type: :uuid, foreign_key: { to_table: :mar_count_lines }
      t.string :source
      t.text :reason
      t.datetime :occurred_at, null: false
      t.timestamps
    end

    create_table :notifications, id: :uuid do |t|
      t.references :user, type: :uuid, null: false, foreign_key: true
      t.string :kind, null: false
      t.string :severity, null: false
      t.references :subject, type: :uuid, polymorphic: true
      t.text :title, null: false
      t.text :body
      t.string :href
      t.string :dedupe_key, null: false
      t.integer :escalation_level, null: false, default: 0
      t.boolean :requires_acknowledgement, null: false, default: false
      t.datetime :read_at
      t.datetime :acknowledged_at
      t.datetime :emailed_at
      t.timestamps
    end
    add_index :notifications, [:user_id, :dedupe_key], unique: true
    add_index :notifications, [:user_id, :read_at]
  end
end
