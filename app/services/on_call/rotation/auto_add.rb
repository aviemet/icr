class OnCall::Rotation::AutoAdd
  def self.call(apply_edit: true)
    new(apply_edit: apply_edit).call
  end

  def initialize(apply_edit: true)
    @apply_edit = apply_edit
  end

  def call
    schedule = OnCall::Schedule.new
    return [] unless Setting.on_call_auto_add_members && schedule.enabled?

    added = candidates(schedule).select { |employee| OnCall::Rotation::Gate.call(employee) }
    return [] if added.empty?

    append(added)
    OnCall::Periods::ApplyEdit.call(effective_at: Time.current) if @apply_edit
    added
  end

  private

  def candidates(schedule)
    skipped_ids = OnCall::RotationMember.pluck(:employee_id) + Array(Setting.on_call_removed_employee_ids)

    schedule.eligible_employees
      .where.not(id: skipped_ids)
      .to_a
      .sort_by { |employee| [employee.person.last_name, employee.person.first_name] }
  end

  def append(employees)
    next_position = OnCall::RotationMember.maximum(:position)&.succ || 0

    ActiveRecord::Base.transaction do
      employees.each.with_index do |employee, offset|
        OnCall::RotationMember.create!(employee: employee, position: next_position + offset)
      end
    end
  end
end
