class OnCall::LogEntryPolicy < ApplicationPolicy
  def escalate?
    update? && (admin? || job_title_allows?(:create, IncidentReport))
  end

  class Scope < ApplicationPolicy::Scope
    def resolve
      return scope.all if admin? || job_title_allows?(:index, OnCall::LogEntry)

      scope.none
    end
  end
end
