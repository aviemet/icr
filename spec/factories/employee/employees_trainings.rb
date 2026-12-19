# == Schema Information
#
# Table name: employees_trainings
#
#  id           :uuid             not null, primary key
#  completed_at :datetime
#  due_on       :date
#  created_at   :datetime         not null
#  updated_at   :datetime         not null
#  employee_id  :uuid             not null
#  training_id  :uuid             not null
#
# Indexes
#
#  index_employees_trainings_on_employee_id                  (employee_id)
#  index_employees_trainings_on_employee_id_and_training_id  (employee_id,training_id) UNIQUE
#  index_employees_trainings_on_training_id                  (training_id)
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id)
#  fk_rails_...  (training_id => trainings.id)
#
FactoryBot.define do
  factory :employees_training, class: "Employee::EmployeesTraining" do
    due_on { nil }
    completed_at { nil }

    employee
    training

    trait :completed do
      completed_at { Time.current }
    end

    trait :overdue do
      due_on { 2.days.ago.to_date }
    end

    trait :due_soon do
      due_on { 3.days.from_now.to_date }
    end
  end
end
