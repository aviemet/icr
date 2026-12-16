class Employee::PipelineStagePolicy < ApplicationPolicy
  class Scope < ApplicationPolicy::Scope
    def resolve
      return scope.all if admin?
      return scope.all if settings_manager?

      scope.none
    end
  end

  def index?
    settings_manager?
  end

  def create?
    settings_manager?
  end

  def update?
    settings_manager?
  end

  def destroy?
    settings_manager?
  end
end
