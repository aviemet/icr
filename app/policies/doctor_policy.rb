class DoctorPolicy < ApplicationPolicy
  class Scope < ApplicationPolicy::Scope
    def resolve
      return scope.all if user.has_role?(:admin)

      case user.person&.agency_role
      when "Employee"
        if user.person.employee&.job_title&.has_role?(:index, Doctor)
          scope.all
        else
          attended_client_ids = ClientsAttendant.current.attendants
            .where(attendant_id: user.person.employee.id)
            .select(:client_id)
          scope.where(id: DoctorsClient.where(client_id: attended_client_ids).select(:doctor_id))
        end
      when "Client"
        scope.where(id: DoctorsClient.where(client_id: user.person.client.id).select(:doctor_id))
      else
        scope.none
      end
    end
  end
end
