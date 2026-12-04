class Employee::JobTitlePolicy < ApplicationPolicy
  class Scope < ApplicationPolicy::Scope
    def resolve
      return scope.all if settings_manager?

      case user.person&.agency_role
      when "Employee"
        if user.person.employee&.job_title&.has_role?(:index, Employee::JobTitle)
          scope.all
        elsif user.person.employee&.job_title
          scope.where(id: user.person.employee.job_title.id)
        else
          scope.none
        end
      when "Client"
        scope.none
      else
        scope.none
      end
    end
  end

  private

  def standard_auth(action)
    settings_manager? || super
  end
end
