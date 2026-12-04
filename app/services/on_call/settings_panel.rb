class OnCall::SettingsPanel
  def self.call
    new.call
  end

  def call
    schedule = OnCall::Schedule.new
    OnCall::Periods::EnsureThrough.call(now: Time.current)

    {
      enabled: schedule.enabled?,
      current: current_assignment,
      members: OnCall::RotationMemberSerializer.many(OnCall::RotationMember.ordered.includes(employee: :person)),
      eligible_employees: OnCall::EligibleEmployeeSerializer.many(
        schedule.eligible_employees.sort_by { |employee| [employee.person.last_name, employee.person.first_name] },
      ),
      periods: OnCall::PeriodSerializer.many(calendar_periods),
      requirements: OnCall::RequirementOptionSerializer.many(gate_requirements),
    }
  end

  private

  def current_assignment
    assignment = OnCall::CurrentAssignment.call
    assignment && Dashboard::Stats::OnCallSerializer.one(assignment)
  end

  def gate_requirements
    Requirement::Requirement.where(scope_type: [nil, "Employee::JobTitle"]).order(:name)
  end

  def calendar_periods
    OnCall::Period
      .where("ends_at > ?", Time.current.last_month.beginning_of_month)
      .order(:starts_at, :created_at)
      .includes(employee: :person)
  end
end
