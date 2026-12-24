class AddPayrollLookupIndexes < ActiveRecord::Migration[8.1]
  def up
    duplicates = select_rows(<<~SQL.squish)
      SELECT pay_period_id, employee_id, COUNT(*)
      FROM timesheets
      GROUP BY pay_period_id, employee_id
      HAVING COUNT(*) > 1
    SQL
    if duplicates.any?
      listing = duplicates.map { |period_id, employee_id, count|
        "pay_period=#{period_id} employee=#{employee_id} count=#{count}"
      }
      raise "Merge duplicate timesheets before migrating:\n#{listing.join("\n")}"
    end

    add_index :timesheets, [:pay_period_id, :employee_id], unique: true
    remove_index :timesheets, :pay_period_id
    add_index :calendar_events, [:starts_at, :ends_at]
  end

  def down
    remove_index :calendar_events, [:starts_at, :ends_at]
    add_index :timesheets, :pay_period_id
    remove_index :timesheets, [:pay_period_id, :employee_id]
  end
end
