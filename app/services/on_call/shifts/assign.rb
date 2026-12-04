class OnCall::Shifts::Assign
  def self.call(attributes)
    new(attributes).call
  end

  def initialize(attributes)
    @attributes = attributes.to_h.symbolize_keys
  end

  def call
    schedule = OnCall::Schedule.new
    return OnCall::Shifts::Result.failure(base: "Turn on the on-call rotation before assigning shifts") unless schedule.enabled?

    employee = Employee.find_by(id: @attributes[:employee_id])
    return OnCall::Shifts::Result.failure(employee_id: "Choose who is on call") if employee.nil?

    override = OnCall::Override.new(
      employee: employee,
      starts_at: @attributes[:starts_at],
      ends_at: @attributes[:ends_at],
      reason: @attributes[:reason].presence,
    )
    return OnCall::Shifts::Result.from_record(override) unless override.valid?

    carve_error = nil
    ActiveRecord::Base.transaction do
      carve_error = OnCall::Shifts::Carve.call(starts_at: override.starts_at, ends_at: override.ends_at)
      raise ActiveRecord::Rollback if carve_error

      override.save!
      override.create_period!(
        source: OnCall::Period::SOURCE_OVERRIDE,
        starts_at: override.starts_at,
        ends_at: override.ends_at,
        employee: employee,
        phone: schedule.phone_for(employee),
      )
    end

    return OnCall::Shifts::Result.failure(base: carve_error) if carve_error

    OnCall::Shifts::Result.success(override.period)
  end
end
