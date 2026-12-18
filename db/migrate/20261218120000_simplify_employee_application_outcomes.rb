# frozen_string_literal: true

class SimplifyEmployeeApplicationOutcomes < ActiveRecord::Migration[8.1]
  def up
    change_table :employee_application_outcomes, bulk: true do |t|
      t.remove :kind
      t.remove :eligible_for_hire
    end
  end

  def down
    change_table :employee_application_outcomes, bulk: true do |t|
      t.column :kind, :integer, null: false, default: 0
      t.column :eligible_for_hire, :boolean, null: false, default: false
    end
  end
end
