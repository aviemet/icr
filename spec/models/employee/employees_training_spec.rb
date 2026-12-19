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
require "rails_helper"

RSpec.describe Employee::EmployeesTraining do
  describe "Validations" do
    it "is valid with valid attributes" do
      expect(build(:employees_training)).to be_valid
    end

    it "is invalid when an employee has duplicate training records" do
      employee = create(:employee)
      training = create(:training)
      create(:employees_training, employee: employee, training: training)

      duplicate = build(:employees_training, employee: employee, training: training)
      expect(duplicate).not_to be_valid
      expect(duplicate.errors[:training_id]).to be_present
    end
  end

  describe "#status" do
    it "returns completed when completed_at is present" do
      expect(build(:employees_training, due_on: 2.days.ago.to_date, completed_at: Time.current).status).to eq(:completed)
    end

    it "returns overdue when incomplete and due_on is in the past" do
      expect(build(:employees_training, due_on: 1.day.ago.to_date, completed_at: nil).status).to eq(:overdue)
    end

    it "returns assigned when incomplete and due_on is today or in the future" do
      expect(build(:employees_training, due_on: Date.current, completed_at: nil).status).to eq(:assigned)
      expect(build(:employees_training, due_on: 3.days.from_now.to_date, completed_at: nil).status).to eq(:assigned)
    end

    it "returns assigned when incomplete and due_on is blank" do
      expect(build(:employees_training, due_on: nil, completed_at: nil).status).to eq(:assigned)
    end
  end
end
