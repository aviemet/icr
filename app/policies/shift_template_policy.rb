class ShiftTemplatePolicy < ApplicationPolicy
  class Scope < ApplicationPolicy::Scope
    def resolve
      return scope.all if admin?
      return scope.none unless user.person&.agency_role == "Employee"
      return scope.all if job_title_allows?(:index, Calendar::Event) || job_title_allows?(:create, Calendar::Event)

      scope.none
    end
  end

  def index?
    calendar_event_index?
  end

  def show?
    calendar_event_index?
  end

  def create?
    calendar_event_create?
  end

  def update?
    calendar_event_create?
  end

  def destroy?
    calendar_event_create?
  end

  def apply?
    calendar_event_create?
  end

  private

  def calendar_event_index?
    return true if admin?
    return false unless user.person&.agency_role == "Employee"

    job_title_allows?(:index, Calendar::Event) || job_title_allows?(:create, Calendar::Event) || current_employee.present?
  end

  def calendar_event_create?
    return true if admin?

    job_title_allows?(:create, Calendar::Event)
  end
end
