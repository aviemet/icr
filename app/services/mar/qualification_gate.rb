class Mar::QualificationGate
  def self.call(employee)
    new(employee).call
  end

  def self.unmet(employee)
    new(employee).unmet
  end

  def initialize(employee)
    @employee = employee
  end

  def call
    unmet.empty?
  end

  def unmet
    return [] if requirement_ids.empty?
    return requirements if @employee.nil?

    Requirement::FulfillmentForEmployee.call(@employee, requirements:).unmet
  end

  private

  def requirement_ids
    @requirement_ids ||= Array(Setting.mar_requirement_ids).map(&:to_s).compact_blank
  end

  def requirements
    @requirements ||= Requirement::Requirement.where(id: requirement_ids).includes_associated.to_a
  end
end
