class ReplaceStartedAtWithDueOnInEmployeesTrainings < ActiveRecord::Migration[8.1]
  def change
    change_table :employees_trainings, bulk: true do |t|
      t.remove :started_at, type: :datetime
      t.date :due_on
    end
  end
end
