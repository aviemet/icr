class MaterializeImplicitOnCallRotationMembers < ActiveRecord::Migration[8.1]
  def up
    schedule = OnCall::Schedule.new
    return unless schedule.enabled?

    listed_ids = OnCall::RotationMember.pluck(:employee_id)
    implicit = schedule.eligible_employees
      .where.not(id: listed_ids)
      .to_a
      .sort_by { |employee| [employee.person.last_name, employee.person.first_name] }

    next_position = OnCall::RotationMember.maximum(:position)&.succ || 0
    implicit.each.with_index do |employee, offset|
      OnCall::RotationMember.create!(employee: employee, position: next_position + offset)
    end
  end

  def down
    raise ActiveRecord::IrreversibleMigration
  end
end
