# frozen_string_literal: true

require "rails_helper"

RSpec.describe Alerts::Sources::DueTrainings do
  it "warns the employee and their active manager for overdue and due-soon incomplete trainings" do
    employee = create(:employee, :employed)
    manager = create(:employee, :employed)
    create(:employees_manager, employee: employee, manager: manager, starts_at: 1.month.ago.to_date, ends_at: nil)

    employee_user = create(:user, person: employee.person)
    manager_user = create(:user, person: manager.person)

    overdue_training = create(:training, name: "CPR")
    due_soon_training = create(:training, name: "First Aid")
    far_future_training = create(:training, name: "Annual Review")
    completed_training = create(:training, name: "Orientation")

    overdue = create(:employees_training, :overdue, employee: employee, training: overdue_training)
    due_soon = create(:employees_training, :due_soon, employee: employee, training: due_soon_training)
    create(:employees_training, employee: employee, training: far_future_training, due_on: 30.days.from_now.to_date)
    create(:employees_training, :completed, employee: employee, training: completed_training, due_on: 1.day.ago.to_date)

    employee_alerts = described_class.call(employee_user)
    expect(employee_alerts.map(&:key)).to contain_exactly(
      "training_due_self_#{overdue.id}",
      "training_due_self_#{due_soon.id}",
    )
    expect(employee_alerts.map(&:severity)).to all(eq("warning"))

    manager_alerts = described_class.call(manager_user)
    expect(manager_alerts.map(&:key)).to contain_exactly(
      "training_due_managed_#{overdue.id}",
      "training_due_managed_#{due_soon.id}",
    )
    expect(manager_alerts.map(&:severity)).to all(eq("warning"))
  end

  it "does not warn a former manager whose assignment ended" do
    employee = create(:employee, :employed)
    former_manager = create(:employee, :employed)
    create(
      :employees_manager,
      employee: employee,
      manager: former_manager,
      starts_at: 2.months.ago.to_date,
      ends_at: 1.day.ago.to_date,
    )
    former_manager_user = create(:user, person: former_manager.person)

    create(:employees_training, :overdue, employee: employee, training: create(:training))

    expect(described_class.call(former_manager_user)).to be_empty
  end
end
