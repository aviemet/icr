class OnCall::Rotation::Gate
  def self.call(employee)
    new(employee).call
  end

  def initialize(employee)
    @employee = employee
  end

  def call
    requirement_ids = Array(Setting.on_call_requirement_ids).map(&:to_s).compact_blank
    return true if requirement_ids.empty?

    requirements = Requirement::Requirement.where(id: requirement_ids).includes_associated.to_a
    Requirement::FulfillmentForEmployee.call(@employee, requirements: requirements).unmet.empty?
  end
end
