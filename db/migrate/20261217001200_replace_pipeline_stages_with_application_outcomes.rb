# frozen_string_literal: true

class ReplacePipelineStagesWithApplicationOutcomes < ActiveRecord::Migration[8.1]
  def up
    create_table :employee_application_outcomes, id: :uuid do |t|
      t.references :employee, type: :uuid, null: false, foreign_key: { to_table: :employees }
      t.integer :kind, null: false
      t.text :reason, null: false
      t.boolean :eligible_for_hire, null: false, default: false
      t.datetime :recorded_at, null: false
      t.datetime :superseded_at
      t.references :recorded_by, type: :uuid, null: true, foreign_key: { to_table: :users }
      t.timestamps
    end

    add_index :employee_application_outcomes,
      :employee_id,
      unique: true,
      where: "superseded_at IS NULL",
      name: "index_employee_application_outcomes_current_per_employee"

    say_with_time "backfill application outcomes and collapse statuses" do
      execute <<~SQL.squish
        INSERT INTO employee_application_outcomes (
          id, employee_id, kind, reason, eligible_for_hire, recorded_at, created_at, updated_at
        )
        SELECT
          gen_random_uuid(),
          id,
          CASE status
            WHEN 3 THEN 0
            WHEN 5 THEN 1
          END,
          COALESCE(NULLIF(ineligibility_reason, ''), 'Migrated from prior status'),
          eligible_for_hire,
          COALESCE(updated_at, created_at, NOW()),
          NOW(),
          NOW()
        FROM employees
        WHERE status IN (3, 5)
      SQL

      execute "UPDATE employees SET status = 0 WHERE status IN (1, 3, 5)"
    end

    remove_foreign_key :employees, column: :pipeline_stage_id if foreign_key_exists?(:employees, column: :pipeline_stage_id)
    remove_foreign_key :employees, column: :pipeline_owner_id if foreign_key_exists?(:employees, column: :pipeline_owner_id)
    remove_index :employees, :pipeline_stage_id if index_exists?(:employees, :pipeline_stage_id)
    remove_index :employees, :pipeline_owner_id if index_exists?(:employees, :pipeline_owner_id)
    remove_column :employees, :pipeline_stage_id, :uuid if column_exists?(:employees, :pipeline_stage_id)
    remove_column :employees, :pipeline_owner_id, :uuid if column_exists?(:employees, :pipeline_owner_id)
    drop_table :employee_pipeline_stages if table_exists?(:employee_pipeline_stages)
  end

  def down
    create_table :employee_pipeline_stages, id: :uuid do |t|
      t.string :name, null: false
      t.string :slug, null: false
      t.integer :position, null: false, default: 0
      t.boolean :active, null: false, default: true
      t.boolean :system, null: false, default: false
      t.timestamps
    end
    add_index :employee_pipeline_stages, :name, unique: true
    add_index :employee_pipeline_stages, :slug, unique: true
    add_index :employee_pipeline_stages, :position
    add_index :employee_pipeline_stages, :active

    add_reference :employees, :pipeline_stage, type: :uuid, null: true, foreign_key: { to_table: :employee_pipeline_stages }
    add_reference :employees, :pipeline_owner, type: :uuid, null: true, foreign_key: { to_table: :employees }

    drop_table :employee_application_outcomes
  end
end
