class IncidentReportPolicy < ApplicationPolicy
  class Scope < ApplicationPolicy::Scope
    def resolve
      return scope.all if admin?

      case user.person&.agency_role
      when "Employee"
        if user.person.employee&.job_title&.has_role?(:index, IncidentReport)
          scope.all
        else
          person_id = user.person.employee.person_id
          scope.where("reported_by_id = ? OR reported_to_id = ?", person_id, person_id)
        end
      when "Client"
        scope.where(client_id: user.person.client.id)
      else
        scope.none
      end
    end
  end

  def update?
    return false if record_finalized?

    standard_auth(:update)
  end

  def destroy?
    return false if record_finalized?

    standard_auth(:destroy)
  end

  def finalize?
    return false if record_finalized?

    standard_auth(:update)
  end

  def escalate_to_sir?
    return false if record_finalized?
    return false unless record.respond_to?(:fir?) && record.fir?

    standard_auth(:update)
  end

  private

  def record_finalized?
    record.respond_to?(:finalized?) && record.finalized?
  end
end
