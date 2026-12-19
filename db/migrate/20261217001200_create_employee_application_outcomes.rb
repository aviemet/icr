# frozen_string_literal: true

class CreateEmployeeApplicationOutcomes < ActiveRecord::Migration[8.1]
  def change
    create_table :employee_application_outcomes, id: :uuid do |t|
      t.references :employee, type: :uuid, null: false, foreign_key: { to_table: :employees }
      t.text :reason, null: false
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
  end
end
