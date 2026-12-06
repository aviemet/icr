class AddCoverageRequirements < ActiveRecord::Migration[8.1]
  def change
    add_column :clients, :requires_24_hour_coverage, :boolean, null: false, default: true
    add_column :categories, :counts_toward_coverage, :boolean, null: false, default: false
    add_check_constraint :shifts,
      "employee_id IS NOT NULL OR support_contact_id IS NOT NULL",
      name: "shifts_require_assignee"
    change_column_null :shift_template_entries, :employee_id, false
  end
end
